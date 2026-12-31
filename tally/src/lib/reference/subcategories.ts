export const MONTHLY_TOTAL_SPENDING_CAP_HKD = 5000;

/** Budgeted per year (HK$) instead of per month, and left out of the monthly threshold. */
export const YEARLY_BUDGETS: Record<string, number> = { "Travel Expense": 40000 };

export const CATEGORY_SUBCATEGORIES = {
  "Coffee & Cafe": ["Coffee", "Cafe", "Cafe Hopping", "Cafe food / home coffee"],
  "Bar & Wine": ["Bar Hopping", "Wine"],
  Miscellaneous: ["Birthday Dinner"],
} as const;

export type ParentCategoryWithSubs = keyof typeof CATEGORY_SUBCATEGORIES;
export type SubcategoryName =
  (typeof CATEGORY_SUBCATEGORIES)[ParentCategoryWithSubs][number];

export interface SubcategoryRule {
  parentCategory: ParentCategoryWithSubs;
  subcategory: SubcategoryName;
  keywords: string[];
}

export const SUBCATEGORY_RULES: SubcategoryRule[] = [
  {
    parentCategory: "Miscellaneous",
    subcategory: "Birthday Dinner",
    keywords: [
      "birthday dinner",
      "bday dinner",
      "birthday treat",
      "birthday meal",
      "birthday cake",
    ],
  },
  {
    parentCategory: "Bar & Wine",
    subcategory: "Bar Hopping",
    keywords: [
      "bar",
      "pub",
      "lounge",
      "cocktail",
      "izakaya",
      "speakeasy",
      "brewery",
      "taproom",
      "wine",
      "whisky",
      "gin",
      "bar leone",
      "coa",
      "argo",
      "quinary",
      "the old man",
      "darkside",
      "penicillin",
      "tell camellia",
      "mostly harmless",
    ],
  },
  {
    parentCategory: "Coffee & Cafe",
    subcategory: "Cafe Hopping",
    keywords: [
      "cafe",
      "café",
      "roastery",
      "roasters",
      "espresso bar",
      "bistro",
      "bakery cafe",
      "patisserie",
      "cupping room",
      "noc coffee",
      "halfway coffee",
      "elephant grounds",
      "fineprint",
      "urban coffee",
      "omotesando",
      "blue bottle",
      "arabica",
      "% arabica",
      "winston",
      "n1 coffee",
      "alcove",
    ],
  },
  {
    parentCategory: "Coffee & Cafe",
    subcategory: "Coffee",
    keywords: [
      "coffee",
      "starbucks",
      "pacific coffee",
      "pret a manger",
      "mccafe",
      "cotti",
      "luckin",
      "flash coffee",
      "manner",
      "tim hortons",
      "espresso",
      "latte",
      "matcha",
    ],
  },
];

export function matchSubcategory(
  merchant: string,
  note?: string | null
): { parentCategory: ParentCategoryWithSubs; subcategory: SubcategoryName } | null {
  const haystack = `${merchant} ${note ?? ""}`.toLowerCase();
  for (const rule of SUBCATEGORY_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      return {
        parentCategory: rule.parentCategory,
        subcategory: rule.subcategory,
      };
    }
  }
  return null;
}

export function evaluateMonthlyCap(totalSpentHkd: number) {
  const remaining = MONTHLY_TOTAL_SPENDING_CAP_HKD - totalSpentHkd;
  const percentUsed = Math.round(
    (totalSpentHkd / MONTHLY_TOTAL_SPENDING_CAP_HKD) * 100
  );
  return {
    cap: MONTHLY_TOTAL_SPENDING_CAP_HKD,
    spent: totalSpentHkd,
    remaining,
    percentUsed,
    isWarning: percentUsed >= 85 && totalSpentHkd <= MONTHLY_TOTAL_SPENDING_CAP_HKD,
    isExceeded: totalSpentHkd > MONTHLY_TOTAL_SPENDING_CAP_HKD,
  };
}

export function validateThresholdSum(categoryThresholds: number[]) {
  const sum = categoryThresholds.reduce((acc, v) => acc + (Number(v) || 0), 0);
  return {
    sum,
    cap: MONTHLY_TOTAL_SPENDING_CAP_HKD,
    isValid: sum <= MONTHLY_TOTAL_SPENDING_CAP_HKD,
    overBy: Math.max(0, sum - MONTHLY_TOTAL_SPENDING_CAP_HKD),
  };
}
