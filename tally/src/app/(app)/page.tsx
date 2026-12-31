import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { getCityData } from "@/lib/queries/city-data";
import { CityMap, type CityCategory } from "@/components/city/city-map";

export const metadata: Metadata = { title: "My city" };

export default async function CityPage() {
  await requireAuth();
  const data = await getCityData(await getSettings());
  const spent = new Map<string, number>();
  for (const r of data.records) {
    const key = `${r.cat} ${r.day.slice(0, 7)}`;
    spent.set(key, (spent.get(key) ?? 0) + r.amount);
  }
  const categories: CityCategory[] = data.categories.map((c) => ({
    id: c.id,
    name: c.name,
    months: Object.fromEntries(
      data.months.map((m) => [m.key, { spent: spent.get(`${c.id} ${m.key}`) ?? 0, limit: c.limits[m.key] ?? 0 }]),
    ),
  }));

  return <CityMap categories={categories} months={data.months} currency={data.currency} />;
}
