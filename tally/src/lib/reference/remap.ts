// The classifier and old data still speak in the previous category names.
// This is the single place that translates them to the city's categories.
export const OTHER_PERSONAL = "Other Personal Expense";

const FROM_PERSONAL: Record<string, { category: string; subcategory?: string }> = {
  Coffee: { category: "Coffee & Cafe", subcategory: "Coffee" },
  "Cafe Hopping": { category: "Coffee & Cafe", subcategory: "Cafe Hopping" },
  "Bar Hopping": { category: "Bar & Wine", subcategory: "Bar Hopping" },
  Skincare: { category: "Skincare" },
  Makeup: { category: "Cosmetics", subcategory: "Makeup" },
  "Leisure clothing": { category: "Clothing", subcategory: "Leisure clothing" },
  "Work clothing": { category: "Clothing", subcategory: "Work clothing" },
};

export const MISC = "Miscellaneous";

const SUBSCRIPTION_SUBS: Record<string, string> = {
  App: "Subscriptions", AI: "Subscriptions", Streaming: "Subscriptions", News: "Subscriptions", "Gym Membership": "Gym",
};

export function remapCategory(category: string, subcategory?: string): { category: string; subcategory?: string } {
  if (category === "Food" && subcategory === "Cafe") return { category: "Coffee & Cafe", subcategory: "Cafe" };
  if (category === "Personal Expense" || category === OTHER_PERSONAL) {
    return (subcategory && FROM_PERSONAL[subcategory]) || { category: OTHER_PERSONAL, subcategory };
  }
  if (category === "Gift") return { category: MISC, subcategory: subcategory ?? "Gift" };
  if (category === "Transfers to People" || category === "Fees & Charges" || category === "Other") return { category: MISC, subcategory: "Others" };
  if (category === "Subscription" && subcategory) {
    return { category, subcategory: SUBSCRIPTION_SUBS[subcategory] ?? subcategory };
  }
  return { category, subcategory };
}
