"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { Avatar } from "@/components/city/avatar";
import { Billboard } from "@/components/city/billboard";
import { EnterLink } from "@/components/city/enter-link";
import { BUILDINGS, type Motif } from "@/lib/city";
import { formatMoney } from "@/lib/money";

export type CityCategory = {
  id: string;
  name: string;
  year: number;
  all: number;
  months: Record<string, { spent: number; limit: number }>;
};

/* Lots sit on an isometric lattice, grouped by type around the billboard. */
const DX = 244;
const DY = 141;
const WIDTH = 6 * DX + 460;
const HEIGHT = 230 + 7 * DY + 200;
const LOTS: Record<Motif, [number, number]> = {
  // food and drink
  coffee: [2, 1], bar: [1, 2], food: [0, 3], groceries: [1, 4],
  // shopping and beauty
  mall: [4, 1], clothing: [5, 2], cosmetics: [6, 3], skincare: [5, 4],
  // travel and transport
  mtr: [0, 5], airport: [1, 6],
  // bills and everyday life
  bills: [6, 5], subscription: [5, 6], misc: [4, 7], gathering: [2, 7],
  vault: [3, 8],
};
const point = ([u, v]: [number, number]) => ({ x: 230 + u * DX, y: 230 + (v - 1) * DY });
const PLAZA = point([3, 4]);
/* My life themes: a name over each district. */
const THEMES: Array<[string, number, number]> = [
  ["Eat & drink", 0.6, 0.55], ["Style & self-care", 5.4, 0.55], ["On the move", 0.2, 7.3], ["Home & growth", 5.8, 7.3],
];
const MIN_ZOOM = 0.2;
const MAX_ZOOM = 1.2;
const clamp = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

export function CityMap({
  categories,
  months,
  year,
  since,
  currency,
}: {
  categories: CityCategory[];
  months: Array<{ key: string; label: string; soFar: boolean }>;
  year: string;
  since: string | null;
  currency: string;
}) {
  const [range, setRange] = useState<"month" | "year" | "all">("month");
  const [monthKey, setMonthKey] = useState(months[0]?.key ?? "");
  const [zoom, setZoom] = useState(0.55);
  const [chosen, setChosen] = useState<Motif | null>(null);
  const view = useRef<HTMLDivElement>(null);
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const target = useRef<{ x: number; y: number }>(PLAZA);

  const money = (v: number) => formatMoney(v, currency, { decimals: false });
  const month = months.find((m) => m.key === monthKey) ?? months[0];
  const amount = (c: CityCategory) =>
    range === "year" ? c.year : range === "all" ? c.all : (c.months[month?.key ?? ""]?.spent ?? 0);
  const period =
    range === "month"
      ? `${month?.label ?? ""}${month?.soFar ? " (so far)" : ""}`
      : range === "year"
        ? `${year} so far`
        : since
          ? `All time, since ${since}`
          : "All time";

  const places = [...BUILDINGS, { motif: "vault" as const, title: "Expense centre", names: [] as string[] }];
  const buildings = places.map((b) => {
    const category = b.names.map((n) => categories.find((c) => c.name === n)).find(Boolean);
    return { ...b, category, value: category ? amount(category) : 0 };
  });
  const ranked = categories
    .map((c) => ({ id: c.id, name: c.name, spentMinor: amount(c), limitMinor: range === "month" ? (c.months[month?.key ?? ""]?.limit ?? 0) : null }))
    .filter((c) => c.spentMinor > 0)
    .sort((a, b) => b.spentMinor - a.spentMinor);
  const total = ranked.reduce((sum, c) => sum + c.spentMinor, 0);
  const biggest = buildings.filter((b) => b.value > 0).sort((a, b) => b.value - a.value)[0];
  const here = buildings.find((b) => b.motif === chosen) ?? biggest;
  const herSpot = here ? point(LOTS[here.motif]) : PLAZA;

  function centre(spot: { x: number; y: number }, z: number, smooth: boolean) {
    const el = view.current;
    if (!el) return;
    el.scrollTo({
      left: spot.x * z - el.clientWidth / 2,
      top: spot.y * z - el.clientHeight / 2,
      behavior: smooth ? "smooth" : "auto",
    });
  }

  // Start on the billboard, sized to fit the screen's width.
  useEffect(() => {
    const z = Math.min(0.8, clamp((view.current?.clientWidth ?? 390) / 520));
    setZoom(z);
    requestAnimationFrame(() => centre(PLAZA, z, false));
  }, []);

  function goTo(motif: string) {
    const next = (motif || null) as Motif | null;
    setChosen(next);
    const spot = next ? point(LOTS[next]) : PLAZA;
    target.current = spot;
    const z = next ? Math.max(zoom, 0.8) : zoom;
    setZoom(z);
    requestAnimationFrame(() => centre(spot, z, true));
  }

  function zoomTo(z: number, spot = target.current) {
    setZoom(clamp(z));
    requestAnimationFrame(() => centre(spot, clamp(z), false));
  }

  function wholeCity() {
    const el = view.current;
    if (el) zoomTo(Math.min(el.clientWidth / WIDTH, el.clientHeight / HEIGHT), { x: WIDTH / 2, y: HEIGHT / 2 });
  }

  const gap = (e: TouchEvent) =>
    Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);

  const chip = "h-9 shrink-0 rounded-full border border-border px-3.5 text-[13px] aria-pressed:bg-foreground aria-pressed:text-background";
  const chosenBuilding = buildings.find((b) => b.motif === chosen);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {(["month", "year", "all"] as const).map((r) => (
          <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)} className={chip}>
            {r === "month" ? "Month" : r === "year" ? "Year" : "All time"}
          </button>
        ))}
        {range === "month" ? (
          <select aria-label="Month" value={month?.key} onChange={(e) => setMonthKey(e.target.value)} className="h-9 rounded-full border border-border bg-background px-3 text-[13px]">
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        ) : null}
        <select aria-label="Go to" value={chosen ?? ""} onChange={(e) => goTo(e.target.value)} className="h-9 min-w-0 flex-1 rounded-full border border-border bg-background px-3 text-[13px]">
          <option value="">Go to: billboard</option>
          {buildings.map((b) => (
            <option key={b.motif} value={b.motif}>
              Go to: {b.title} ({money(b.value)})
            </option>
          ))}
        </select>
      </div>

      <div className="relative">
        <div
          ref={view}
          className="h-[68dvh] min-h-[380px] touch-pan-x touch-pan-y overflow-auto rounded-xl border border-border bg-[#f7f7f8]"
          onTouchStart={(e) => {
            if (e.touches.length === 2) pinch.current = { distance: gap(e), zoom };
          }}
          onTouchMove={(e) => {
            if (e.touches.length === 2 && pinch.current) setZoom(clamp((pinch.current.zoom * gap(e)) / pinch.current.distance));
          }}
          onTouchEnd={() => (pinch.current = null)}
        >
          <div className="relative overflow-hidden" style={{ width: WIDTH * zoom, height: HEIGHT * zoom }}>
            <div className="absolute top-0 left-0 origin-top-left" style={{ width: WIDTH, height: HEIGHT, transform: `scale(${zoom})` }}>
              <Streets />
              {THEMES.map(([name, u, v]) => (
                <span key={name} className="absolute -translate-x-1/2 text-[30px] font-light tracking-wide whitespace-nowrap text-[#55565e]" style={{ left: point([u, v]).x, top: point([u, v]).y }}>
                  {name}
                </span>
              ))}
              {buildings.map((b) => {
                const spot = point(LOTS[b.motif]);
                const vault = b.motif === "vault";
                const href = vault ? "/settings" : b.category ? `/dashboard?category=${b.category.id}` : "/dashboard";
                return (
                  <div key={b.motif} className="pointer-events-none absolute" style={{ left: spot.x - 227, top: spot.y - 188, width: 453, height: 340, zIndex: LOTS[b.motif][1] * 2 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/city/${b.motif}-lot.svg`} alt="" width={453} height={340} className="block" />
                    <EnterLink
                      href={href}
                      motif={b.motif}
                      title={b.title}
                      className="pointer-events-auto absolute inset-0 [clip-path:polygon(50%_5%,74%_28%,74%_62%,50%_84%,26%_62%,26%_28%)]"
                    >
                      <span className="sr-only">{b.title}</span>
                    </EnterLink>
                    <span className="absolute bottom-[50px] left-1/2 -translate-x-1/2 rounded-full border border-[#dcdde1] bg-white/95 px-3 py-1 text-[17px] font-medium whitespace-nowrap text-[#2c2b30]">
                      {vault ? b.title : `${b.title} · ${money(b.value)}`}
                    </span>
                  </div>
                );
              })}
              <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: PLAZA.x, top: PLAZA.y - 20, width: 470, zIndex: 9 }}>
                <Link href="/dashboard" aria-label="Open all charts" className="block">
                  <Billboard period={period} top={ranked.slice(0, 5)} total={total} currency={currency} />
                </Link>
              </div>
              <Avatar
                className="pointer-events-none absolute h-24 drop-shadow-lg transition-all duration-1000 ease-in-out motion-reduce:transition-none"
                style={{ left: herSpot.x + 70, top: herSpot.y - 10, zIndex: 20 }}
              />
              <span className="map-bus" style={{ left: 40, top: 130, zIndex: 3 }} />
              <span className="map-bus map-bus-late" style={{ left: 40, top: 610, zIndex: 11 }} />
              <span className="map-plane">✈️</span>
            </div>
          </div>
        </div>

        <div className="absolute right-2 bottom-2 flex gap-1.5">
          <button type="button" onClick={wholeCity} className="h-9 rounded-full bg-black/75 px-3 text-[12.5px] text-white">
            Whole city
          </button>
          <button type="button" aria-label="Zoom out" onClick={() => zoomTo(zoom - 0.15)} className="size-9 rounded-full bg-black/75 text-[18px] text-white">
            −
          </button>
          <button type="button" aria-label="Zoom in" onClick={() => zoomTo(zoom + 0.15)} className="size-9 rounded-full bg-black/75 text-[18px] text-white">
            +
          </button>
        </div>
      </div>

      {chosenBuilding ? (
        <EnterLink
          href={chosenBuilding.motif === "vault" ? "/settings" : chosenBuilding.category ? `/dashboard?category=${chosenBuilding.category.id}` : "/dashboard"}
          motif={chosenBuilding.motif}
          title={chosenBuilding.title}
          className="rounded-xl bg-foreground py-3 text-center text-[14px] font-medium text-background"
        >
          Enter {chosenBuilding.title}
        </EnterLink>
      ) : null}

      <Link href="/dashboard" className="rounded-xl border border-border py-3 text-center text-[14px] font-medium">
        Billboard: all trends, subcategories and threshold charts
      </Link>

      {biggest ? (
        <p className="rounded-lg bg-muted px-4 py-3 text-[14px]">
          {period}: you have lived mostly in <span className="font-semibold">{biggest.category?.name}</span> ({money(biggest.value)}).
        </p>
      ) : null}
    </div>
  );
}

/** Lane markings along the gaps between lots. */
function Streets() {
  const slope = DY / DX;
  const lines = [];
  for (let k = -10; k <= 14; k += 2) {
    // Both diagonals pass midway between neighbouring lots.
    const down = 230 - DY + k * DY - slope * 230;
    const up = 230 - DY + (k + 1) * DY + slope * 230;
    lines.push(<path key={`d${k}`} d={`M0 ${down}L${WIDTH} ${down + slope * WIDTH}`} />);
    lines.push(<path key={`u${k}`} d={`M0 ${up}L${WIDTH} ${up - slope * WIDTH}`} />);
  }
  return (
    <svg width={WIDTH} height={HEIGHT} className="absolute inset-0" aria-hidden="true" fill="none">
      <g stroke="#e4e6e9" strokeWidth="26">{lines}</g>
      <g stroke="#fff" strokeWidth="3" strokeDasharray="18 16">{lines}</g>
    </svg>
  );
}
