-- Merge duplicate top-level categories (same name, no parent), keeping the oldest row (lowest rowid).
-- Then block new duplicates with a partial unique index.

-- Top-level duplicates that are not the keeper.
CREATE TEMP TABLE "_dup_top" AS
SELECT c."id" AS "id"
FROM "Category" c
WHERE c."parentId" IS NULL
  AND EXISTS (
    SELECT 1 FROM "Category" k
    WHERE k."parentId" IS NULL AND k."name" = c."name" AND k."rowid" < c."rowid"
  );

-- Repoint anything that points at a duplicate to the keeper with the same name.
UPDATE "Transaction" SET "categoryId" = (
  SELECT k."id" FROM "Category" k
  WHERE k."parentId" IS NULL
    AND k."name" = (SELECT d."name" FROM "Category" d WHERE d."id" = "Transaction"."categoryId")
  ORDER BY k."rowid" LIMIT 1
)
WHERE "categoryId" IN (SELECT "id" FROM "_dup_top");

UPDATE "MerchantRule" SET "categoryId" = (
  SELECT k."id" FROM "Category" k
  WHERE k."parentId" IS NULL
    AND k."name" = (SELECT d."name" FROM "Category" d WHERE d."id" = "MerchantRule"."categoryId")
  ORDER BY k."rowid" LIMIT 1
)
WHERE "categoryId" IN (SELECT "id" FROM "_dup_top");

UPDATE "AlertRule" SET "categoryId" = (
  SELECT k."id" FROM "Category" k
  WHERE k."parentId" IS NULL
    AND k."name" = (SELECT d."name" FROM "Category" d WHERE d."id" = "AlertRule"."categoryId")
  ORDER BY k."rowid" LIMIT 1
)
WHERE "categoryId" IN (SELECT "id" FROM "_dup_top");

UPDATE OR IGNORE "Budget" SET "categoryId" = (
  SELECT k."id" FROM "Category" k
  WHERE k."parentId" IS NULL
    AND k."name" = (SELECT d."name" FROM "Category" d WHERE d."id" = "Budget"."categoryId")
  ORDER BY k."rowid" LIMIT 1
)
WHERE "categoryId" IN (SELECT "id" FROM "_dup_top");
DELETE FROM "Budget" WHERE "categoryId" IN (SELECT "id" FROM "_dup_top");

-- Move sub-categories under the keeper.
UPDATE OR IGNORE "Category" SET "parentId" = (
  SELECT k."id" FROM "Category" k
  WHERE k."parentId" IS NULL
    AND k."name" = (SELECT d."name" FROM "Category" d WHERE d."id" = "Category"."parentId")
  ORDER BY k."rowid" LIMIT 1
)
WHERE "parentId" IN (SELECT "id" FROM "_dup_top");

-- Sub-categories that clash with the keeper's children are removed.
-- Point their transactions at the keeper's child with the same name first, so no label is lost.
UPDATE "Transaction" SET "subcategoryId" = (
  SELECT k."id" FROM "Category" d
  JOIN "Category" dp ON dp."id" = d."parentId"
  JOIN "Category" kp ON kp."name" = dp."name" AND kp."parentId" IS NULL AND kp."id" NOT IN (SELECT "id" FROM "_dup_top")
  JOIN "Category" k ON k."parentId" = kp."id" AND k."name" = d."name"
  WHERE d."id" = "Transaction"."subcategoryId"
  LIMIT 1
)
WHERE "subcategoryId" IN (SELECT "id" FROM "Category" WHERE "parentId" IN (SELECT "id" FROM "_dup_top"));
DELETE FROM "Category" WHERE "parentId" IN (SELECT "id" FROM "_dup_top");

DELETE FROM "Category" WHERE "id" IN (SELECT "id" FROM "_dup_top");

DROP TABLE "_dup_top";

CREATE UNIQUE INDEX IF NOT EXISTS "Category_top_level_name_key" ON "Category"("name") WHERE "parentId" IS NULL;
