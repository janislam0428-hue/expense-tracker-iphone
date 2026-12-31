"use client";

import { useState } from "react";
import { formatMoney } from "@/lib/money";

export type BillboardMonth = {
  key: string;
  label: string;
  soFar: boolean;
  top: Array<{ id: string; name: string; spentMinor: number; limitMinor: number }>;
};

export function Billboard({ months, currency }: { months: BillboardMonth[]; currency: string }) {
  const [key, setKey] = useState(months[0]?.key);
  const month = months.find((m) => m.key === key) ?? months[0];
  if (!month) return null;
  const money = (v: number) => formatMoney(v, currency, { decimals: false });

  return (
    <section aria-label="Top spending billboard">
      <div className="rounded-xl border-4 border-[#3a3a44] bg-[#17171f] p-4 text-white">
        <h2 className="text-[13px] font-medium text-[#ffd76a]">
          Top spending, {month.label}
          {month.soFar ? " (so far)" : ""}
        </h2>
        {month.top.length === 0 ? (
          <p className="mt-3 text-[14px] text-white/70">No confirmed spending yet.</p>
        ) : (
          <ol className="mt-2 divide-y divide-white/10">
            {month.top.map((c, i) => {
              const diff = c.spentMinor - c.limitMinor;
              return (
                <li key={c.id} className="flex items-baseline gap-3 py-2">
                  <span className="w-4 text-[13px] text-white/50">{i + 1}</span>
                  <span className={`min-w-0 flex-1 truncate ${i === 0 ? "text-[19px] font-semibold" : "text-[14px]"}`}>{c.name}</span>
                  <span className="tabular text-right">
                    <span className="block text-[14px] font-medium">{money(c.spentMinor)}</span>
                    <span className={`block text-[11.5px] ${diff > 0 ? "text-[#ff9b9b]" : "text-[#9be7b0]"}`}>
                      {money(Math.abs(diff))} {diff > 0 ? "over" : "under"} threshold
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <div className="mx-auto h-4 w-2/3 border-x-4 border-[#3a3a44]" aria-hidden />
      <div className="flex gap-1.5 overflow-x-auto pt-1">
        {months.map((m) => (
          <button
            key={m.key}
            type="button"
            aria-pressed={m.key === month.key}
            onClick={() => setKey(m.key)}
            className="h-8 shrink-0 rounded-full border border-border px-3 text-[12.5px] aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {m.label}
          </button>
        ))}
      </div>
    </section>
  );
}
