import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getCityData } from "@/lib/queries/city-data";
import { MONTHLY_TOTAL_SPENDING_CAP_HKD } from "@/lib/reference/subcategories";
import { Vault } from "@/components/city/vault";

export const metadata: Metadata = { title: "Expense centre" };

export default async function VaultPage() {
  await requireAuth();
  const [data, rules] = await Promise.all([
    getCityData(await getSettings()),
    db.alertRule.findMany({ where: { scope: "card_profile" } }),
  ]);
  const month = data.months[0];
  const thisMonth = data.records.filter((r) => r.day.startsWith(month.key));
  const paid = new Map<string, number>();
  for (const r of thisMonth) if (r.source) paid.set(r.source, (paid.get(r.source) ?? 0) + r.amount);

  return (
    <Vault
      currency={data.currency}
      monthLabel={month.label}
      cap={MONTHLY_TOTAL_SPENDING_CAP_HKD * 100}
      travel={{
        budget: data.categories.reduce((t, c) => t + c.yearly, 0),
        spent: data.records
          .filter((r) => r.day.startsWith(month.key.slice(0, 4)) && data.categories.some((c) => c.yearly && c.id === r.cat))
          .reduce((t, r) => t + r.amount, 0),
        year: month.key.slice(0, 4),
      }}
      lines={data.categories
        .filter((c) => !c.yearly)
        .map((c) => ({
          id: c.id,
          name: c.name,
          budget: c.limits[month.key],
          spent: thisMonth.filter((r) => r.cat === c.id).reduce((t, r) => t + r.amount, 0),
        }))
        .sort((a, b) => b.spent - a.spent)}
      paidWith={[...paid.entries()].map(([name, spent]) => ({ name, spent })).sort((a, b) => b.spent - a.spent)}
      notes={Object.fromEntries(rules.map((r) => [r.strategy, JSON.parse(r.params)]))}
    />
  );
}
