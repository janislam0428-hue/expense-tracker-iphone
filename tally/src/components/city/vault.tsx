"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { updateCategoryThresholdQuick } from "@/app/(app)/settings/actions";
import { saveCardNotes } from "@/app/(app)/room/vault/actions";
import { BEST_CARD, CARDS, CARDS_CHECKED, type Card } from "@/lib/cards";
import { formatMoney } from "@/lib/money";

type Line = { id: string; name: string; budget: number; spent: number };
type Notes = Record<string, { dueDay: number | null; fee: string }>;

const panel = "rounded-xl border border-border bg-card p-4";
const input = "h-9 w-24 rounded-lg border border-border bg-background px-2 text-right text-[13px]";
const button = "h-9 rounded-full bg-foreground px-3 text-[12.5px] font-medium text-background disabled:opacity-40";

export function Vault({
  currency, monthLabel, cap, travel, lines, paidWith, notes,
}: {
  currency: string;
  monthLabel: string;
  cap: number;
  travel: { budget: number; spent: number; year: string };
  lines: Line[];
  paidWith: Array<{ name: string; spent: number }>;
  notes: Notes;
}) {
  const money = (v: number) => formatMoney(v, currency, { decimals: false });
  const budget = lines.reduce((t, l) => t + l.budget, 0);
  const spent = lines.reduce((t, l) => t + l.spent, 0);

  return (
    <div className="city-arrive flex flex-col gap-4">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="self-start rounded-full border border-border px-4 py-2 text-[13px] font-medium">← Back to city</a>

      <section className="overflow-hidden rounded-2xl bg-[#17171f] text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/city/vault-room.svg" alt="Me sitting inside the expense centre" width={480} height={300} className="block w-full" />
        <div className="grid grid-cols-3 gap-2 p-3">
          {([["Expense", spent], ["Budgeted", budget], [spent > budget ? "Over" : "Left", Math.abs(budget - spent)]] as const).map(([label, value]) => (
            <div key={label} className="rounded-lg bg-white/10 p-2">
              <p className="text-[11px] text-white/60">{label} · {monthLabel}</p>
              <p className="tabular text-[19px] font-bold">{money(value)}</p>
            </div>
          ))}
        </div>
      </section>

      {travel.budget ? (
        <section className={panel}>
          <h2 className="text-[14px] font-medium">Travel · {travel.year}</h2>
          <p className="text-[13px]">
            {money(travel.spent)} of {money(travel.budget)} a year · {money(Math.abs(travel.budget - travel.spent))} {travel.spent > travel.budget ? "over" : "left"}
          </p>
          <span className="mt-2 block h-1.5 rounded-full bg-muted">
            <span className="block h-full rounded-full bg-foreground/70" style={{ width: `${Math.min(100, Math.max(0, (travel.spent / travel.budget) * 100))}%` }} />
          </span>
        </section>
      ) : null}

      <section className={panel}>
        <h2 className="text-[14px] font-medium">Budgets</h2>
        <p className={`mb-2 text-[12px] ${budget > cap ? "text-red-500" : "text-muted-foreground"}`}>
          {money(budget)} budgeted of your {money(cap)} monthly cap
        </p>
        <ul className="divide-y divide-border">
          {lines.map((l) => <BudgetRow key={l.id} line={l} money={money} />)}
        </ul>
      </section>

      <section className={panel}>
        <h2 className="mb-3 text-[14px] font-medium">My cards</h2>
        <div className="flex flex-col gap-4">
          {CARDS.map((c) => <CardRow key={c.key} card={c} saved={notes[c.key]} />)}
        </div>
        <p className="mt-3 text-[11.5px] text-muted-foreground">
          Terms checked {CARDS_CHECKED}. Confirm with the bank before relying on them. No card numbers are stored.
        </p>
      </section>

      <section className={panel}>
        <h2 className="mb-2 text-[14px] font-medium">Paid with · {monthLabel}</h2>
        {paidWith.length === 0 ? <p className="text-[13px] text-muted-foreground">No payment sources recorded yet.</p> : null}
        {paidWith.map((p) => (
          <p key={p.name} className="flex justify-between py-1 text-[13px]"><span>{p.name}</span><span className="tabular">{money(p.spent)}</span></p>
        ))}
      </section>

      <section className={panel}>
        <h2 className="text-[14px] font-medium">Taxes and investments</h2>
        <p className="text-[13px] text-muted-foreground">Coming in a later phase.</p>
        <Link href="/settings" className="mt-3 inline-block text-[13px] underline">All other settings</Link>
      </section>
    </div>
  );
}

function BudgetRow({ line, money }: { line: Line; money: (v: number) => string }) {
  const [value, setValue] = useState(String(Math.round(line.budget / 100)));
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const amount = Math.round(Number(value) * 100);
  const changed = value.trim() !== "" && Number.isFinite(amount) && amount >= 0 && amount !== line.budget;
  const used = line.budget > 0 ? Math.round((line.spent / line.budget) * 100) : 0;

  function save() {
    start(async () => {
      const result = await updateCategoryThresholdQuick(line.id, amount, { source: "manual" });
      setMessage(result.error ?? "Saved");
    });
  }

  return (
    <li className="py-2.5">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">{line.name}</span>
          <span className={`block text-[12px] ${used > 100 ? "text-red-500" : "text-muted-foreground"}`}>{money(line.spent)} used · {used}%</span>
        </span>
        <input aria-label={`Monthly budget for ${line.name}`} inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} className={input} />
        <button type="button" disabled={!changed || pending} onClick={save} className={button}>Save</button>
      </div>
      <span className="mt-1 block h-1.5 rounded-full bg-muted">
        <span className={`block h-full rounded-full ${used > 100 ? "bg-red-500" : "bg-foreground/70"}`} style={{ width: `${Math.min(100, Math.max(0, used))}%` }} />
      </span>
      {BEST_CARD[line.name] ? <p className="mt-1 text-[11.5px] text-muted-foreground">Best card: {BEST_CARD[line.name]}</p> : null}
      {message ? <p className="mt-1 text-[12px]" role="status">{message}</p> : null}
    </li>
  );
}

function CardRow({ card, saved }: { card: Card; saved?: { dueDay: number | null; fee: string } }) {
  const [day, setDay] = useState(saved?.dueDay ? String(saved.dueDay) : "");
  const [fee, setFee] = useState(saved?.fee ?? "");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  function save() {
    start(async () => {
      const result = await saveCardNotes(card.key, day ? Number(day) : null, fee);
      setMessage(result.error ?? "Saved");
    });
  }

  return (
    <div className="border-b border-border pb-4 last:border-0 last:pb-0">
      <div className="flex h-24 w-40 flex-col justify-between rounded-xl p-3 text-white shadow-md" style={{ background: card.color }}>
        <span className="h-4 w-6 rounded bg-[#e8c766]" />
        <span className="text-[12px] font-semibold">{card.name}</span>
      </div>
      <p className="mt-2 text-[13px]">Annual fee: {saved?.fee || card.fee}</p>
      <ul className="mt-1 list-disc pl-4 text-[12.5px]">
        {card.earn.map((e) => <li key={e}>{e}</li>)}
      </ul>
      <p className="mt-1 text-[12.5px]">{card.redeem}</p>
      <a href={card.source} target="_blank" rel="noreferrer" className="text-[11.5px] underline">Source</a>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px]">
        <label className="flex items-center gap-1.5">Payment day <input inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value.replace(/\D/g, "").slice(0, 2))} className="h-9 w-14 rounded-lg border border-border bg-background px-2 text-center" /></label>
        <input aria-label={`My annual fee for ${card.name}`} placeholder="My fee (optional)" value={fee} onChange={(e) => setFee(e.target.value)} className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-2" />
        <button type="button" disabled={pending} onClick={save} className={button}>Save</button>
      </div>
      {message ? <p className="mt-1 text-[12px]" role="status">{message}</p> : null}
    </div>
  );
}
