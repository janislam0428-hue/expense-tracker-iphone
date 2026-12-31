import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getCityData } from "@/lib/queries/city-data";
import { BUILDINGS } from "@/lib/city";
import { Room } from "@/components/city/room";

export const metadata: Metadata = { title: "Inside" };

export default async function RoomPage({ params, searchParams }: PageProps<"/room/[motif]">) {
  await requireAuth();
  const { motif } = await params;
  const { m } = await searchParams;
  const building = BUILDINGS.find((b) => b.motif === motif);
  if (!building) notFound();

  const data = await getCityData(await getSettings());
  const category = building.names.map((n) => data.categories.find((c) => c.name === n)).find(Boolean);
  const subcategories = category
    ? await db.category.findMany({ where: { parentId: category.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } })
    : [];
  const asked = typeof m === "string" ? m.split(",") : [];
  const initial = data.months.map((x) => x.key).filter((k) => asked.includes(k));

  return (
    <Room
      motif={building.motif}
      title={building.title}
      currency={data.currency}
      today={data.today}
      subcategories={subcategories}
      months={data.months}
      limits={category?.limits ?? {}}
      yearly={category?.yearly ?? 0}
      records={category ? data.records.filter((r) => r.cat === category.id) : []}
      initial={initial.length ? initial : [data.months[0].key]}
    />
  );
}
