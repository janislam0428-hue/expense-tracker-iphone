import { YEARLY_BUDGETS } from "@/lib/reference/subcategories";
import { db } from "@/lib/db";
import { demoScope, type AppSettings } from "@/lib/settings";
import { getOverview } from "@/lib/queries/overview";
import { formatInZone } from "@/lib/time";

/** Retired categories count towards Miscellaneous until the data move has run. */
const INTO_MISC = ["Miscellaneous", "Gift", "Transfers to People", "Fees & Charges", "Other"];

export type CityRecord = { id: string; cat: string; day: string; amount: number; merchant: string; sub: string | null; source: string | null };
export type MonthOption = { key: string; label: string };

const monthLabel = (key: string) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" });

/** Everything the city, the rooms and the expense centre draw from. */
export async function getCityData(settings: AppSettings) {
  const [o, rows] = await Promise.all([
    getOverview(settings),
    db.transaction.findMany({
      where: {
        ...demoScope(settings),
        categoryId: { not: null },
        type: { in: ["expense", "refund"] },
        purposeStatus: { in: ["auto", "confirmed"] },
        duplicateOfId: null,
      },
      orderBy: { occurredAt: "desc" },
      select: {
        id: true, categoryId: true, occurredAt: true, amountMinor: true, type: true, merchant: true,
        subcategoryId: true, source: { select: { name: true } },
      },
    }),
  ]);
  const zone = settings.timezone;
  const misc = INTO_MISC.map((n) => o.spendCategories.find((c) => c.name === n)).find(Boolean);
  const alias = new Map<string, string>();
  if (misc) for (const c of o.spendCategories) if (INTO_MISC.includes(c.name)) alias.set(c.id, misc.id);
  const spend = o.spendCategories.filter((c) => !alias.has(c.id) || c.id === misc?.id);
  const known = new Set(spend.map((c) => c.id));

  const records: CityRecord[] = (rows as any[])
    .map((t) => ({
      id: t.id,
      cat: alias.get(t.categoryId!) ?? t.categoryId!,
      day: formatInZone(t.occurredAt, "yyyy-MM-dd", zone),
      amount: (t.type === "refund" ? -1 : 1) * t.amountMinor,
      merchant: t.merchant,
      sub: t.subcategoryId,
      source: t.source.name,
    }))
    .filter((r) => known.has(r.cat));

  // Every month from the first record to this one, newest first.
  const today = formatInZone(new Date(), "yyyy-MM-dd", zone);
  const first = records.reduce((min, r) => (r.day < min ? r.day : min), today).slice(0, 7);
  const months: MonthOption[] = [];
  let year: number = Number(today.slice(0, 4));
  let month: number = Number(today.slice(5, 7));
  while (months.length < 120) {
    const key: string = `${year}-${String(month).padStart(2, "0")}`;
    months.push({ key, label: monthLabel(key) });
    if (key <= first) break;
    month -= 1;
    if (month === 0) {
      year -= 1;
      month = 12;
    }
  }

  const categories = spend.map((c) => {
    const yearly = (YEARLY_BUDGETS[c.name] ?? 0) * 100;
    const fallback = yearly ? 0 : (c.monthlyAlertMinor ?? settings.alertThresholdMinor);
    const limits: Record<string, number> = {};
    for (const mo of months) {
      const snapshot = o.monthlySnapshots.find((s) => s.monthKey === mo.key);
      limits[mo.key] = yearly ? 0 : (snapshot?.categoryPacing.find((p) => p.categoryId === c.id)?.limitMinor ?? fallback);
    }
    return {
      id: c.id,
      name: c.name,
      budget: fallback,
      yearly,
      limits,
    };
  });

  return { currency: settings.currency, today: Number(today.slice(8)), months, categories, records };
}
