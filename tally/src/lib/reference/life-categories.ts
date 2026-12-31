import type { Db } from "@/lib/db-client";
import { ensureReferenceData } from "./ensure";
import { MISC, remapCategory } from "./remap";

const RETIRED = ["Gift", "Transfers to People", "Fees & Charges", "Other"];

/**
 * Gift becomes Miscellaneous; "Transfers to People", "Fees & Charges" and "Other" move into its "Others";
 * subscriptions are regrouped. Only category links change, nothing is deleted. Safe to run twice.
 */
export async function tidyLifeCategories(db: Db) {
  return db.$transaction(
    async (db) => {
      const root = (name: string) => db.category.findFirst({ where: { name, parentId: null } });

      // Rename in place so Gift's threshold and budgets carry over.
      const gift = await root("Gift");
      if (gift && !(await root(MISC))) {
        await db.category.update({ where: { id: gift.id }, data: { name: MISC, color: "gray" } });
      }
      await ensureReferenceData(db);
      let moved = 0;

      // What was filed as plain "Gift" keeps that label as a subcategory.
      const misc = (await root(MISC))!;
      if (gift && gift.id === misc.id) {
        const sub = await db.category.findFirst({ where: { parentId: misc.id, name: "Gift" } });
        if (sub) await db.transaction.updateMany({ where: { categoryId: misc.id, subcategoryId: null }, data: { subcategoryId: sub.id } });
      }

      async function move(oldId: string, parentName: string, childName?: string) {
        const parent = (await root(parentName))!;
        const child = childName
          ? await db.category.findFirst({ where: { parentId: parent.id, name: childName } })
          : null;
        const res = await db.transaction.updateMany({
          where: { OR: [{ subcategoryId: oldId }, { categoryId: oldId }] },
          data: { categoryId: parent.id, subcategoryId: child?.id ?? null },
        });
        moved += res.count;
        await db.merchantRule.updateMany({ where: { categoryId: oldId }, data: { categoryId: child?.id ?? parent.id } });
        await db.category.update({ where: { id: oldId }, data: { archived: true } });
      }

      for (const name of RETIRED) {
        const old = await root(name);
        if (!old || old.archived) continue;
        // Children first: moving the parent's records would otherwise clear their subcategory.
        for (const child of await db.category.findMany({ where: { parentId: old.id } })) {
          const target = remapCategory(name, child.name);
          await move(child.id, target.category, target.subcategory);
        }
        const target = remapCategory(name);
        await move(old.id, target.category, target.subcategory);
      }

      const subscription = await root("Subscription");
      if (subscription) {
        for (const child of await db.category.findMany({ where: { parentId: subscription.id, archived: false } })) {
          const target = remapCategory("Subscription", child.name);
          if (target.subcategory !== child.name) await move(child.id, target.category, target.subcategory);
        }
      }
      return { moved };
    },
    { timeout: 120_000 },
  );
}
