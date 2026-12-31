"use client";

import { useState } from "react";

const chip = "h-8 shrink-0 rounded-full border border-border bg-background px-3 text-[12.5px] aria-pressed:bg-foreground aria-pressed:text-background";

/** Pick one month, several to compare, a whole year or everything. */
export function MonthFilter({
  months, selected, onChange,
}: {
  months: Array<{ key: string; label: string }>;
  selected: string[];
  onChange: (keys: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const years = [...new Set(months.map((m) => m.key.slice(0, 4)))];
  const label =
    selected.length === months.length && months.length > 1
      ? "All time"
      : selected.length === 1
        ? (months.find((m) => m.key === selected[0])?.label ?? "Month")
        : `${selected.length} months`;

  function toggle(key: string) {
    const next = selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key];
    if (next.length) onChange(months.filter((m) => next.includes(m.key)).map((m) => m.key));
  }

  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="h-9 rounded-full border border-border bg-background px-3.5 text-[13px] font-medium">
        {label} ▾
      </button>
      {open ? (
        <div className="absolute top-10 left-0 z-30 w-[min(86vw,360px)] rounded-2xl border border-border bg-background p-3 shadow-xl">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={chip} onClick={() => onChange([months[0].key])}>This month</button>
            {years.map((y) => (
              <button key={y} type="button" className={chip} onClick={() => onChange(months.filter((m) => m.key.startsWith(y)).map((m) => m.key))}>
                Year {y}
              </button>
            ))}
            <button type="button" className={chip} onClick={() => onChange(months.map((m) => m.key))}>All time</button>
          </div>
          <p className="mt-3 mb-1.5 text-[12px] text-muted-foreground">Tap several months to compare them</p>
          <div className="flex max-h-44 flex-wrap gap-1.5 overflow-auto">
            {months.map((m) => (
              <button key={m.key} type="button" aria-pressed={selected.includes(m.key)} onClick={() => toggle(m.key)} className={chip}>
                {m.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setOpen(false)} className="mt-3 h-9 w-full rounded-full bg-foreground text-[13px] font-medium text-background">Done</button>
        </div>
      ) : null}
    </div>
  );
}
