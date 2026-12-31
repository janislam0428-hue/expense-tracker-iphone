"use client";

import { useState } from "react";
import { MonthFilter } from "@/components/city/month-filter";
import type { Motif } from "@/lib/city";
import { formatMoney } from "@/lib/money";
import type { CityRecord, MonthOption } from "@/lib/queries/city-data";

const sum = (list: CityRecord[]) => list.reduce((t, e) => t + e.amount, 0);
const panel = "rounded-xl border border-border bg-card p-4";
const chip = "h-8 shrink-0 rounded-full border border-border px-3 text-[12.5px] aria-pressed:bg-foreground aria-pressed:text-background";
const short = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" });

export function Room({
  motif, title, currency, today, subcategories, months, limits, yearly, records, initial,
}: {
  motif: Motif;
  title: string;
  currency: string;
  today: number;
  subcategories: Array<{ id: string; name: string }>;
  months: MonthOption[];
  limits: Record<string, number>;
  /** Yearly budget in minor units, or 0 for a monthly one. */
  yearly: number;
  records: CityRecord[];
  initial: string[];
}) {
  const [selected, setSelected] = useState(initial);
  const [day, setDay] = useState(today);
  const [sub, setSub] = useState("all");
  const [shown, setShown] = useState(20);
  const money = (v: number) => formatMoney(v, currency, { decimals: false });

  const chosen = records.filter((r) => selected.includes(r.day.slice(0, 7)));
  const visible = sub === "all" ? chosen : chosen.filter((r) => (r.sub ?? "none") === sub);
  const total = sum(visible);
  // Budgets are set per category, so they only apply when no subcategory is picked.
  const budget = sub === "all" ? selected.reduce((t, k) => t + (limits[k] ?? 0), 0) : 0;

  // Oldest first, so the comparison reads left to right.
  const rows = months
    .filter((m) => selected.includes(m.key))
    .reverse()
    .map((m) => {
      const list = visible.filter((r) => r.day.startsWith(m.key));
      return {
        ...m,
        spent: sum(list),
        byDay: sum(list.filter((r) => Number(r.day.slice(8)) <= day)),
        budget: sub === "all" ? (limits[m.key] ?? 0) : 0,
      };
    });
  const byDay = rows.reduce((t, r) => t + r.byDay, 0);
  const year = months[0].key.slice(0, 4);
  const yearSpent = sum(records.filter((r) => r.day.startsWith(year)));
  const used = budget > 0 ? Math.round((byDay / budget) * 100) : 0;
  const peak = Math.max(1, ...rows.flatMap((r) => [r.spent, r.budget]));

  const names = new Map(subcategories.map((s) => [s.id, s.name]));
  const bySub = [...subcategories, { id: "none", name: "Not set" }]
    .map((s) => ({ ...s, value: sum(chosen.filter((r) => (r.sub ?? "none") === s.id)) }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);

  const stat = (label: string, value: string, tone = "") => (
    <div className="rounded-lg bg-white/10 p-2">
      <p className="text-[11px] text-white/60">{label}</p>
      <p className={`tabular text-[20px] leading-tight font-bold ${tone}`}>{value}</p>
    </div>
  );

  return (
    <div className="city-arrive flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        {/* A full page load: always returns to a fresh city. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="rounded-full border border-border px-4 py-2 text-[13px] font-medium">← Back to city</a>
        <MonthFilter months={months} selected={selected} onChange={setSelected} />
      </div>

      <section aria-label={`Inside ${title}`} className="overflow-hidden rounded-2xl bg-[#17171f]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/city/${motif}-room.svg`} alt={`Me sitting inside the ${title}`} width={480} height={300} className="block w-full" />
        <div className="p-3 text-white">
          <p className="mb-2 text-[13px] text-[#ffd76a]">{title}</p>
          {yearly ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {stat("Expense", money(total))}
              {stat(`Budget for ${year}`, money(yearly))}
              {stat(`Used in ${year}`, `${Math.round((yearSpent / yearly) * 100)}%`, yearSpent > yearly ? "text-[#ff8080]" : "text-[#9be7b0]")}
              {stat(yearSpent > yearly ? "Over" : "Left", money(Math.abs(yearly - yearSpent)))}
            </div>
          ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stat("Expense", money(total))}
            {stat("Budgeted", budget ? money(budget) : "—")}
            {stat(`Used by day ${day}`, budget ? `${used}%` : money(byDay), used > 100 ? "text-[#ff8080]" : "text-[#9be7b0]")}
            {stat(total > budget ? "Over" : "Left", budget ? money(Math.abs(budget - total)) : "—", budget && total > budget ? "text-[#ff8080]" : "")}
          </div>
          )}
          <label className="mt-3 flex items-center gap-3 text-[12px] text-white/70">
            Day of month
            <input type="range" min={1} max={31} value={day} onChange={(e) => setDay(Number(e.target.value))} className="min-w-0 flex-1" />
            <span className="tabular w-5 text-right">{day}</span>
          </label>
        </div>
      </section>

      <section className={panel}>
        <h2 className="mb-1 text-[14px] font-medium">Month comparison</h2>
        <p className="mb-3 text-[12px] text-muted-foreground">Solid: spent by day {day}. Light: full month. Line: budget.</p>
        <div className="flex h-36 items-end gap-2 overflow-x-auto">
          {rows.map((r) => (
            <div key={r.key} className="flex h-full min-w-[34px] flex-1 flex-col items-center gap-1">
              <div className="relative w-full flex-1">
                <span className="absolute inset-x-0 bottom-0 rounded-t bg-foreground/20" style={{ height: `${(Math.max(0, r.spent) / peak) * 100}%` }} />
                <span className="absolute inset-x-0 bottom-0 rounded-t bg-foreground/70" style={{ height: `${(Math.max(0, r.byDay) / peak) * 100}%` }} />
                {r.budget ? <span className="absolute inset-x-0 h-0.5 bg-red-500" style={{ bottom: `${(r.budget / peak) * 100}%` }} /> : null}
              </div>
              <span className="text-[10px] whitespace-nowrap">{r.label}</span>
            </div>
          ))}
        </div>
        <table className="tabular mt-3 w-full text-right text-[12.5px]">
          <thead className="text-muted-foreground">
            <tr><th className="text-left font-normal">Month</th><th className="font-normal">By day {day}</th><th className="font-normal">Month</th><th className="font-normal">Budget</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t border-border">
                <td className="py-1.5 text-left">{r.label}</td>
                <td>{money(r.byDay)}</td>
                <td className={r.budget && r.spent > r.budget ? "text-red-500" : ""}>{money(r.spent)}</td>
                <td>{r.budget ? money(r.budget) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={panel}>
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
        {sub !== "all" ? <button type="button" onClick={() => setSub("all")} className={`${chip} mt-2`}>Show all</button> : null}
      </section>

      <section className={panel}>
        <h2 className="mb-1 text-[14px] font-medium">Transactions ({visible.length})</h2>
        {visible.length === 0 ? <p className="text-[13px] text-muted-foreground">No transactions in this period.</p> : null}
        <ul className="divide-y divide-border">
          {visible.slice(0, shown).map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
              <span className="min-w-0">
                <span className="block truncate font-medium">{r.merchant}</span>
                <span className="block text-[12px] text-muted-foreground">{short(r.day)} · {names.get(r.sub ?? "") ?? "No subcategory"}</span>
              </span>
              <span className="tabular shrink-0">{money(r.amount)}</span>
            </li>
          ))}
        </ul>
        {visible.length > shown ? <button type="button" onClick={() => setShown(shown + 40)} className={`${chip} mt-2`}>Show more</button> : null}
      </section>
    </div>
  );
}
