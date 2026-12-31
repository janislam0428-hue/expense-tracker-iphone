import type { Metadata } from "next";
import Link from "next/link";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { demoScope, getSettings } from "@/lib/settings";
import { getOverview } from "@/lib/queries/overview";
import { formatInZone } from "@/lib/time";
import { PageHeader } from "@/components/app/page-header";
import { CityMap, type CityCategory } from "@/components/city/city-map";
import { BUILDINGS } from "@/lib/city";

export const metadata: Metadata = { title: "My city" };

export default async function CityPage() {
  await requireAuth();
  const settings = await getSettings();
  const [o, totals] = await Promise.all([
    getOverview(settings),
    // All-time totals, to find the area you have "lived in" the most.
    db.transaction.groupBy({
      by: ["categoryId", "type"],
      where: {
        ...demoScope(settings),
        type: { in: ["expense", "refund"] },
        purposeStatus: { in: ["auto", "confirmed"] },
        duplicateOfId: null,
      },
      _sum: { amountMinor: true },
      _min: { occurredAt: true },
    }),
  ]);
  const lifetime = new Map<string, number>();
  let since: Date | null = null;
  for (const row of totals) {
    const first = row._min.occurredAt;
    if (first && (!since || first < since)) since = first;
    if (!row.categoryId) continue;
    const signed = (row.type === "refund" ? -1 : 1) * (row._sum.amountMinor ?? 0);
    lifetime.set(row.categoryId, (lifetime.get(row.categoryId) ?? 0) + signed);
  }
  const thisYear = new Map(o.horizons.year.byCategory.map((c) => [c.id, c.netMinor]));
  const categories: CityCategory[] = o.spendCategories.map((c) => ({
    id: c.id,
    name: c.name,
    year: thisYear.get(c.id) ?? 0,
    all: lifetime.get(c.id) ?? 0,
    months: Object.fromEntries(
      o.monthlySnapshots.map((m) => {
        const pace = m.categoryPacing.find((p) => p.categoryId === c.id);
        return [m.monthKey, { spent: pace?.spentMinor ?? 0, limit: pace?.limitMinor ?? 0 }];
      }),
    ),
  }));
  const months = o.monthlySnapshots.map((m) => ({ key: m.monthKey, label: m.shortLabel, soFar: m.isCurrentMonth }));
  const housed = new Set(BUILDINGS.flatMap((b) => b.names));
  const elsewhere = categories.filter((c) => !housed.has(c.name));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="My city" description="Drag to look around. Pinch or use + and − to zoom." />

      <CityMap
        categories={categories}
        months={months}
        year={formatInZone(o.month.start, "yyyy", settings.timezone)}
        since={since ? formatInZone(since, "d MMM yyyy", settings.timezone) : null}
        currency={settings.currency}
      />

      {elsewhere.length ? (
        <nav aria-label="Categories without a building" className="flex flex-wrap gap-2">
          {elsewhere.map((c) => (
            <Link key={c.id} href={`/dashboard?category=${c.id}`} className="rounded-full border border-border px-3 py-1.5 text-[12.5px]">
              {c.name}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
