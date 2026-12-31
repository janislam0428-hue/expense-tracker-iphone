// Published card terms, checked on the date below. Banks change them: confirm on the bank's site.
export const CARDS_CHECKED = "31 Dec 2026";

export type Card = { key: string; name: string; color: string; fee: string; earn: string[]; redeem: string; source: string };

export const CARDS: Card[] = [
  {
    key: "hsbc-red", name: "HSBC Red", color: "linear-gradient(135deg,#d01f2e,#8d0f1c)",
    fee: "No annual fee",
    earn: ["4% RewardCash online (monthly cap applies)", "Up to 8% at selected shops", "0.4% on other spending"],
    redeem: "RewardCash: offset the statement, swap for miles or gifts",
    source: "https://www.hsbc.com.hk/credit-cards/",
  },
  {
    key: "amex-centurion", name: "Amex Centurion", color: "linear-gradient(135deg,#3b3b40,#0e0e11)",
    fee: "Not published: enter yours",
    earn: ["1.5 points per HK$1 in Hong Kong", "3 points per HK$1 in foreign currency"],
    redeem: "Membership Rewards points: flights, hotels and gifts",
    source: "https://www.americanexpress.com/en-hk/rewards/membership-rewards/terms",
  },
  {
    key: "scb-cathay", name: "Standard Chartered Cathay", color: "linear-gradient(135deg,#1d6b5a,#0c3a31)",
    fee: "HK$2,000, first year waived",
    earn: ["HK$2 = 1 mile on Cathay and HK Express", "HK$4 = 1 mile dining, hotels, overseas (confirmed to 31 Dec 2026 only)", "HK$6 = 1 mile on other spending"],
    redeem: "Asia Miles go straight to Cathay: flights, upgrades, shopping",
    source: "https://www.moneyhero.com.hk/en/credit-card/products/standard-chartered-cathay-mastercard",
  },
];

/** Which of my cards earns best for each kind of spending, on the terms above. */
export const BEST_CARD: Record<string, string> = {
  Food: "Standard Chartered Cathay (dining)",
  "Coffee & Cafe": "Standard Chartered Cathay (dining)",
  "Bar & Wine": "Standard Chartered Cathay (dining)",
  Gathering: "Standard Chartered Cathay (dining)",
  "Travel Expense": "Cathay card for Cathay flights; Amex for foreign currency",
  Clothing: "HSBC Red when bought online",
  Cosmetics: "HSBC Red when bought online",
  Skincare: "HSBC Red when bought online",
  Subscription: "HSBC Red (online)",
};
