// Which building stands for which category. `names` are matched in order, so the
// older name still works before the category move has run.
export type Motif =
  | "coffee" | "bar" | "skincare" | "cosmetics" | "clothing" | "mall" | "food" | "mtr" | "airport"
  | "groceries" | "gathering" | "misc" | "bills" | "subscription" | "vault";

export type Building = { motif: Motif; title: string; names: string[] };

export const BUILDINGS: Building[] = [
  { motif: "coffee", title: "Coffee & cafe", names: ["Coffee & Cafe"] },
  { motif: "bar", title: "Bar corner", names: ["Bar & Wine"] },
  { motif: "skincare", title: "Skincare studio", names: ["Skincare"] },
  { motif: "cosmetics", title: "Cosmetics", names: ["Cosmetics"] },
  { motif: "clothing", title: "Clothing boutique", names: ["Clothing"] },
  { motif: "mall", title: "Daily essentials", names: ["Other Personal Expense", "Personal Expense"] },
  { motif: "food", title: "Food court", names: ["Food"] },
  { motif: "mtr", title: "MTR station", names: ["Transport"] },
  { motif: "airport", title: "Travel airport", names: ["Travel Expense"] },
  { motif: "groceries", title: "Grocery market", names: ["Groceries"] },
  { motif: "gathering", title: "Gathering hall", names: ["Gathering"] },
  { motif: "misc", title: "Miscellaneous", names: ["Miscellaneous", "Gift"] },
  { motif: "bills", title: "Bills office", names: ["Bills"] },
  { motif: "subscription", title: "Subs, gym & learning", names: ["Subscription"] },
];
