import type { Metadata } from "next";
import Link from "next/link";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { demoScope, getSettings } from "@/lib/settings";
import { getOverview } from "@/lib/queries/overview";
import { formatMoney } from "@/lib/money";
import { formatInZone } from "@/lib/time";
import { BUILDINGS } from "@/lib/city";
import { PageHeader } from "@/components/app/page-header";
import { Billboard } from "@/components/city/billboard";
import { BuildingArt } from "@/components/city/building-art";
import { EnterLink } from "@/components/city/enter-link";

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
  const money = (v: number) => formatMoney(v, settings.currency, { decimals: false });

  const lifetime = new Map<string, number>();
  let since: Date | null = null;
  for (const row of totals) {
    const first = row._min.occurredAt;
    if (first && (!since || first < since)) since = first;
    if (!row.categoryId) continue;
    const signed = (row.type === "refund" ? -1 : 1) * (row._sum.amountMinor ?? 0);
    lifetime.set(row.categoryId, (lifetime.get(row.categoryId) ?? 0) + signed);
  }
  const home = o.spendCategories
    .map((c) => ({ id: c.id, name: c.name, total: lifetime.get(c.id) ?? 0 }))
    .sort((a, b) => b.total - a.total)
    .find((c) => c.total > 0);

  const current = o.monthlySnapshots[0];
  const spent = new Map(current?.categoryPacing.map((c) => [c.categoryId, c.spentMinor]));
  const buildings = BUILDINGS.map((b) => {
    const category = b.names.map((n) => o.spendCategories.find((c) => c.name === n)).find(Boolean);
    return { ...b, category, spentMinor: category ? (spent.get(category.id) ?? 0) : 0 };
  });
  const shown = new Set(buildings.map((b) => b.category?.id));
  const elsewhere = o.spendCategories.filter((c) => !shown.has(c.id));

  const months = o.monthlySnapshots.map((m) => ({
    key: m.monthKey,
    label: m.shortLabel,
    soFar: m.isCurrentMonth,
    top: m.categoryPacing
      .filter((c) => c.spentMinor > 0)
      .sort((a, b) => b.spentMinor - a.spentMinor)
      .slice(0, 5)
      .map((c) => ({ id: c.categoryId, name: c.name, spentMinor: c.spentMinor, limitMinor: c.limitMinor })),
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="My city" description="Tap a building to open its dashboard." />

      <Billboard months={months} currency={settings.currency} />

      {home && since ? (
        <p className="rounded-lg bg-muted px-4 py-3 text-[14px]">
          Since {formatInZone(since, "d MMM yyyy", settings.timezone)} you have lived mostly in{" "}
          <span className="font-semibold">{home.name}</span> ({money(home.total)}).
        </p>
      ) : null}

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {buildings.map((b) => (
          <li key={b.motif}>
            <EnterLink
              href={b.category ? `/dashboard?category=${b.category.id}` : "/dashboard"}
              motif={b.motif}
              title={b.title}
              className="block overflow-hidden rounded-xl border border-border transition-transform active:scale-[0.98]"
            >
              <BuildingArt motif={b.motif} here={Boolean(home && b.category?.id === home.id)} />
              <span className="block px-3 py-2">
                <span className="block truncate text-[13.5px] font-medium">{b.title}</span>
                <span className="tabular block text-[12.5px] text-muted-foreground">{money(b.spentMinor)} this month</span>
              </span>
            </EnterLink>
          </li>
        ))}
        <li className="col-span-2 md:col-span-1">
          <EnterLink href="/settings" motif="vault" title="Expense management centre" className="block overflow-hidden rounded-xl border-2 border-[#c99a24]">
            <BuildingArt motif="vault" />
            <span className="block px-3 py-2">
              <span className="block text-[13.5px] font-medium">Expense management centre</span>
              <span className="block text-[12.5px] text-muted-foreground">Edit spending thresholds</span>
            </span>
          </EnterLink>
        </li>
      </ul>

      {elsewhere.length ? (
        <nav aria-label="Other categories" className="flex flex-wrap gap-2">
          {elsewhere.map((c) => (
            <Link key={c.id} href={`/dashboard?category=${c.id}`} className="rounded-full border border-border px-3 py-1.5 text-[12.5px]">
              {c.name} {money(spent.get(c.id) ?? 0)}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
