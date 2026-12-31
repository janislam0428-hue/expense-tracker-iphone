"use client";

import Link from "next/link";
import { useState } from "react";
import { AvatarBack } from "@/components/city/avatar";
import type { Motif } from "@/lib/city";
import { formatMoney } from "@/lib/money";

type Entry = { id: string; day: string; amount: number; merchant: string; sub: string | null };
type Month = { key: string; label: string; days: number; limit: number };

/* Wall and floor of each room. */
const brick = "repeating-linear-gradient(0deg,transparent 0 14px,#e9d9cf66 14px 16px),repeating-linear-gradient(90deg,transparent 0 34px,#e9d9cf40 34px 36px),#9a5139";
const panel = "repeating-linear-gradient(90deg,#4a3328 0 6px,#211d27 6px 22px)";
const WALLS: Record<Motif, string> = {
  coffee: brick, bar: panel, skincare: "#f6d5dd", cosmetics: "#eab3c3", clothing: "#cfe3d8", mall: "#d3e2f4",
  food: "#f2c99a", mtr: "#cfe3ea", airport: "#bfdcf5", groceries: "#d6e8c0", gathering: "#ddd3ee",
  misc: "#d5d7dc", bills: "#f3e3ae", subscription: "#cbd3e4", vault: "#3a3022",
};

const sum = (list: Entry[]) => list.reduce((t, e) => t + e.amount, 0);
const card = "rounded-xl border border-border bg-card p-4";
const chip = "h-8 shrink-0 rounded-full border border-border px-3 text-[12.5px] aria-pressed:bg-foreground aria-pressed:text-background";

/** Monday of the week that a yyyy-MM-dd day falls in. */
function weekOf(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
const short = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function Room({
  motif, title, categoryName, currency, subcategories, months, records,
}: {
  motif: Motif;
  title: string;
  categoryName: string | null;
  currency: string;
  subcategories: Array<{ id: string; name: string }>;
  months: Month[];
  records: Entry[];
}) {
  const [range, setRange] = useState(months[0]?.key ?? "all");
  const [sub, setSub] = useState("all");
  const [trend, setTrend] = useState<"month" | "week">("month");
  const [shown, setShown] = useState(20);

  const money = (v: number) => formatMoney(v, currency, { decimals: false });
  const year = months[0]?.key.slice(0, 4) ?? "";
  const month = months.find((m) => m.key === range);
  const prefix = range === "all" ? "" : range === "year" ? year : range;
  const label = range === "all" ? "All time" : range === "year" ? `${year} so far` : (month?.label ?? "");

  const inRange = records.filter((r) => r.day.startsWith(prefix));
  const visible = sub === "all" ? inRange : inRange.filter((r) => (r.sub ?? "none") === sub);
  const total = sum(visible);

  const previous = month ? months[months.indexOf(month) + 1] : undefined;
  const before = previous
    ? sum(records.filter((r) => r.day.startsWith(previous.key) && (sub === "all" || (r.sub ?? "none") === sub)))
    : 0;
  const days = month?.days || new Set(visible.map((r) => r.day)).size || 1;

  const names = new Map(subcategories.map((s) => [s.id, s.name]));
  const bySub = [...subcategories.map((s) => ({ id: s.id, name: s.name })), { id: "none", name: "Not set" }]
    .map((s) => ({ ...s, value: sum(inRange.filter((r) => (r.sub ?? "none") === s.id)) }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);

  // The trend always shows history, filtered by the chosen subcategory.
  const history = sub === "all" ? records : records.filter((r) => (r.sub ?? "none") === sub);
  const buckets = new Map<string, number>();
  for (const r of history) {
    const key = trend === "month" ? r.day.slice(0, 7) : weekOf(r.day);
    buckets.set(key, (buckets.get(key) ?? 0) + r.amount);
  }
  const bars =
    trend === "month"
      ? [...months].reverse().map((m) => ({ key: m.key, label: m.label, value: buckets.get(m.key) ?? 0 }))
      : [...buckets.entries()].sort().slice(-8).map(([key, value]) => ({ key, label: short(key), value }));
  const peak = Math.max(1, ...bars.map((b) => b.value));

  const limit = sub === "all" ? (month?.limit ?? 0) : 0;
  const used = limit > 0 ? Math.round((total / limit) * 100) : 0;
  const dark = motif === "bar" || motif === "vault";

  return (
    <div className="flex flex-col gap-4">
      <Link href="/" className="self-start rounded-full border border-border px-3 py-1.5 text-[13px]">
        ← Back to city
      </Link>

      {/* The room: themed wall, big screen, and me watching it. */}
      <section aria-label={`Inside ${title}`} className="relative overflow-hidden rounded-2xl px-4 pt-4 pb-24" style={{ background: WALLS[motif] }}>
        <div className="flex items-start justify-between">
          <h1 className={`rounded-md px-2 py-1 text-[15px] font-semibold ${dark ? "text-[#ff8be4]" : "bg-white/85 text-[#2c2b30]"}`}>{title}</h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/city/${motif}-lot.svg`} alt="" className="-mt-2 h-20" />
        </div>
        <div className="mx-auto max-w-[560px] rounded-2xl border-[8px] border-[#3a3a44] bg-[#17171f] p-4 text-center text-white shadow-2xl">
          <p className="text-[13px] text-[#ffd76a]">
            {categoryName ?? title} · {label}
          </p>
          <p className="tabular text-[40px] leading-tight font-bold">{money(total)}</p>
          {limit > 0 ? (
            <>
              <div className="my-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div className={`h-full ${used > 100 ? "bg-[#ff8080]" : "bg-[#9be7b0]"}`} style={{ width: `${Math.min(100, Math.max(0, used))}%` }} />
              </div>
              <p className="text-[13px]">
                {used}% of {money(limit)} · {money(Math.abs(limit - total))} {total > limit ? "over" : "left"}
              </p>
            </>
          ) : null}
          <p className="mt-2 text-[12.5px] text-white/70">
            {visible.length} transactions · {money(Math.round(total / days))} a day
            {previous ? ` · ${total - before >= 0 ? "+" : "−"}${money(Math.abs(total - before))} vs ${previous.label}` : ""}
          </p>
        </div>
        <div className="pointer-events-none absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
          <AvatarBack className="-mb-6 h-28 drop-shadow-lg" />
          <span className="h-10 w-28 rounded-t-3xl bg-[#6b5a50]" />
        </div>
      </section>

      <div className="flex gap-1.5 overflow-x-auto" aria-label="Period">
        {months.map((m) => (
          <button key={m.key} type="button" aria-pressed={range === m.key} onClick={() => setRange(m.key)} className={chip}>
            {m.label}
          </button>
        ))}
        <button type="button" aria-pressed={range === "year"} onClick={() => setRange("year")} className={chip}>
          Year
        </button>
        <button type="button" aria-pressed={range === "all"} onClick={() => setRange("all")} className={chip}>
          All time
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={card}>
          <h2 className="mb-2 text-[14px] font-medium">Subcategories (tap to filter)</h2>
          {bySub.length === 0 ? <p className="text-[13px] text-muted-foreground">Nothing in this period.</p> : null}
          {bySub.map((s) => (
            <button key={s.id} type="button" aria-pressed={sub === s.id} onClick={() => setSub(sub === s.id ? "all" : s.id)} className="block w-full rounded-md px-2 py-1.5 text-left aria-pressed:bg-muted">
              <span className="flex justify-between gap-2 text-[13px]">
                <span className="truncate">{s.name}</span>
                <span className="tabular">{money(s.value)}</span>
              </span>
              <span className="mt-1 block h-1.5 rounded-full bg-muted">
                <span className="block h-full rounded-full bg-foreground/70" style={{ width: `${(s.value / Math.max(1, bySub[0].value)) * 100}%` }} />
              </span>
            </button>
          ))}
          {sub !== "all" ? (
            <button type="button" onClick={() => setSub("all")} className={`${chip} mt-2`}>
              Show all
            </button>
          ) : null}
        </section>

        <section className={card}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[14px] font-medium">Trend</h2>
            <div className="flex gap-1.5">
              {(["month", "week"] as const).map((t) => (
                <button key={t} type="button" aria-pressed={trend === t} onClick={() => setTrend(t)} className={chip}>
                  {t === "month" ? "Monthly" : "Weekly"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex h-40 items-end gap-1.5">
            {bars.map((b) => (
              <div key={b.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="tabular text-[10px] text-muted-foreground">{b.value ? money(b.value) : ""}</span>
                <span className="w-full rounded-t bg-foreground/70" style={{ height: `${Math.max(0, (b.value / peak) * 70)}%` }} />
                <span className="truncate text-[10px]">{b.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={card}>
        <h2 className="mb-1 text-[14px] font-medium">Transactions</h2>
        {visible.length === 0 ? <p className="text-[13px] text-muted-foreground">No transactions in this period.</p> : null}
        <ul className="divide-y divide-border">
          {visible.slice(0, shown).map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
              <span className="min-w-0">
                <span className="block truncate font-medium">{r.merchant}</span>
                <span className="block text-[12px] text-muted-foreground">
                  {short(r.day)} · {names.get(r.sub ?? "") ?? "No subcategory"}
                </span>
              </span>
              <span className="tabular shrink-0">{money(r.amount)}</span>
            </li>
          ))}
        </ul>
        {visible.length > shown ? (
          <button type="button" onClick={() => setShown(shown + 40)} className={`${chip} mt-2`}>
            Show more
          </button>
        ) : null}
      </section>
    </div>
  );
}
