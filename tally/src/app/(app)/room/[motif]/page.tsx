import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { demoScope, getSettings } from "@/lib/settings";
import { getOverview } from "@/lib/queries/overview";
import { formatInZone } from "@/lib/time";
import { BUILDINGS } from "@/lib/city";
import { Room } from "@/components/city/room";

export const metadata: Metadata = { title: "Inside" };

export default async function RoomPage({ params }: PageProps<"/room/[motif]">) {
  await requireAuth();
  const { motif } = await params;
  const building = BUILDINGS.find((b) => b.motif === motif);
  if (!building) notFound();

  const settings = await getSettings();
  const o = await getOverview(settings);
  const category = building.names.map((n) => o.spendCategories.find((c) => c.name === n)).find(Boolean);
  const zone = settings.timezone;

  const [subcategories, transactions] = category
    ? await Promise.all([
        db.category.findMany({ where: { parentId: category.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
        db.transaction.findMany({
          where: {
            ...demoScope(settings),
            categoryId: category.id,
            type: { in: ["expense", "refund"] },
            purposeStatus: { in: ["auto", "confirmed"] },
            duplicateOfId: null,
          },
          orderBy: { occurredAt: "desc" },
          select: { id: true, occurredAt: true, amountMinor: true, type: true, merchant: true, subcategoryId: true },
        }),
      ])
    : [[], []];

  return (
    <Room
      motif={building.motif}
      title={building.title}
      categoryName={category?.name ?? null}
      currency={settings.currency}
      subcategories={subcategories}
      months={o.monthlySnapshots.map((m) => ({
        key: m.monthKey,
        label: m.shortLabel,
        days: m.daysElapsed,
        limit: m.categoryPacing.find((p) => p.categoryId === category?.id)?.limitMinor ?? 0,
      }))}
      records={transactions.map((t) => ({
        id: t.id,
        day: formatInZone(t.occurredAt, "yyyy-MM-dd", zone),
        amount: (t.type === "refund" ? -1 : 1) * t.amountMinor,
        merchant: t.merchant,
        sub: t.subcategoryId,
      }))}
    />
  );
}
