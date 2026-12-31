import type { Db } from "@/lib/db-client";
import { ensureReferenceData } from "./ensure";
import { OTHER_PERSONAL, remapCategory } from "./remap";

const PERSONAL = "Personal Expense";

/**
 * Moves coffee, bar, skincare, cosmetics and clothing into their own categories.
 * Only category links change: no transaction is added, deleted or re-priced. Safe to run twice.
 */
export async function splitPersonalExpense(db: Db) {
  return db.$transaction(
    async (db) => {
      const root = (name: string) => db.category.findFirst({ where: { name, parentId: null } });

      // Rename in place so the threshold, budgets and alerts stay attached.
      const personal = await root(PERSONAL);
      if (personal && !(await root(OTHER_PERSONAL))) {
        await db.category.update({ where: { id: personal.id }, data: { name: OTHER_PERSONAL } });
      }
      await ensureReferenceData(db);

      const other = (await root(OTHER_PERSONAL))!;
      const food = await root("Food");
      const leftover = await root(PERSONAL); // only if both names already existed
      let moved = 0;

      for (const parent of [other, leftover, food]) {
        if (!parent) continue;
        const fromName = parent.id === food?.id ? "Food" : PERSONAL;
        const children = await db.category.findMany({ where: { parentId: parent.id } });
        for (const child of children) {
          const target = remapCategory(fromName, child.name);
          const toParent = await root(target.category);
          if (!toParent || toParent.id === parent.id) continue;
          const toChild = target.subcategory
            ? await db.category.findFirst({ where: { parentId: toParent.id, name: target.subcategory } })
            : null;
          const link = { categoryId: toParent.id, subcategoryId: toChild?.id ?? null };
          const res = await db.transaction.updateMany({
            where: { OR: [{ subcategoryId: child.id }, { categoryId: child.id }] },
            data: link,
          });
          moved += res.count;
          await db.merchantRule.updateMany({
            where: { categoryId: child.id },
            data: { categoryId: toChild?.id ?? toParent.id },
          });
          await db.category.update({ where: { id: child.id }, data: { archived: true } });
        }
      }

      if (leftover) {
        await db.transaction.updateMany({ where: { categoryId: leftover.id }, data: { categoryId: other.id, subcategoryId: null } });
        await db.merchantRule.updateMany({ where: { categoryId: leftover.id }, data: { categoryId: other.id } });
        await db.category.updateMany({ where: { OR: [{ id: leftover.id }, { parentId: leftover.id }] }, data: { archived: true } });
      }
      return { moved };
    },
    { timeout: 120_000 },
  );
}
