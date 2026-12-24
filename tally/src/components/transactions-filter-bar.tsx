"use client";

import { useMemo } from "react";
import {
  CATEGORY_SUBCATEGORIES,
  MONTHLY_TOTAL_SPENDING_CAP_HKD,
  evaluateMonthlyCap,
} from "@/lib/reference/subcategories";

export interface FilterableTransaction {
  id: string;
  occurredAt: string; // ISO string or YYYY-MM-DD
  amount: number; // positive HKD amount
  categoryName: string;
  subcategory?: string | null;
}

export interface TransactionFilterState {
  month: string; // "YYYY-MM" or ""
  dateFrom: string; // "YYYY-MM-DD" or ""
  dateTo: string; // "YYYY-MM-DD" or ""
  category: string; // category name or ""
  subcategory: string; // subcategory name or ""
}

export function filterTransactions<T extends FilterableTransaction>(
  transactions: T[],
  filters: TransactionFilterState
): T[] {
  return transactions.filter((tx) => {
    const txDay = tx.occurredAt.slice(0, 10); // YYYY-MM-DD

    if (filters.dateFrom || filters.dateTo) {
      if (filters.dateFrom && txDay < filters.dateFrom) return false;
      if (filters.dateTo && txDay > filters.dateTo) return false;
    } else if (filters.month) {
      if (!txDay.startsWith(filters.month)) return false;
    }

    if (filters.category && tx.categoryName !== filters.category) return false;
    if (filters.subcategory && (tx.subcategory ?? "") !== filters.subcategory) {
      return false;
    }

    return true;
  });
}

interface Props {
  filters: TransactionFilterState;
  onChange: (next: TransactionFilterState) => void;
  availableMonths: string[]; // e.g. ["2026-12", "2026-11"]
  categories: string[];
  filteredTransactions: FilterableTransaction[];
}

export function TransactionsFilterBar({
  filters,
  onChange,
  availableMonths,
  categories,
  filteredTransactions,
}: Props) {
  const subcategoryOptions = useMemo(() => {
    if (filters.category && filters.category in CATEGORY_SUBCATEGORIES) {
      return [
        ...CATEGORY_SUBCATEGORIES[
          filters.category as keyof typeof CATEGORY_SUBCATEGORIES
        ],
      ];
    }
    return Object.values(CATEGORY_SUBCATEGORIES).flat();
  }, [filters.category]);

  const totalSpent = useMemo(
    () => filteredTransactions.reduce((sum, tx) => sum + Number(tx.amount || 0), 0),
    [filteredTransactions]
  );

  const isFullMonthAllCategories =
    Boolean(filters.month) &&
    !filters.dateFrom &&
    !filters.dateTo &&
    !filters.category &&
    !filters.subcategory;

  const capStatus = evaluateMonthlyCap(totalSpent);

  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* Month filter */}
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Month
          <select
            value={filters.month}
            onChange={(e) =>
              onChange({
                ...filters,
                month: e.target.value,
                dateFrom: "",
                dateTo: "",
              })
            }
            className="rounded-lg border border-zinc-300 bg-transparent px-2.5 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
          >
            <option value="">All Months</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        {/* Date From */}
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          From Date
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) =>
              onChange({
                ...filters,
                month: "",
                dateFrom: e.target.value,
              })
            }
            className="rounded-lg border border-zinc-300 bg-transparent px-2.5 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
          />
        </label>

        {/* Date To */}
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          To Date
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) =>
              onChange({
                ...filters,
                month: "",
                dateTo: e.target.value,
              })
            }
            className="rounded-lg border border-zinc-300 bg-transparent px-2.5 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
          />
        </label>

        {/* Category */}
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Category
          <select
            value={filters.category}
            onChange={(e) =>
              onChange({
                ...filters,
                category: e.target.value,
                subcategory: "",
              })
            }
            className="rounded-lg border border-zinc-300 bg-transparent px-2.5 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        {/* Subcategory */}
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Subcategory
          <select
            value={filters.subcategory}
            onChange={(e) =>
              onChange({
                ...filters,
                subcategory: e.target.value,
              })
            }
            className="rounded-lg border border-zinc-300 bg-transparent px-2.5 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
          >
            <option value="">All Subcategories</option>
            {subcategoryOptions.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Filtered Spending Total + Monthly $5,000 Cap */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">
          Filtered Total ({filteredTransactions.length} transactions):{" "}
          <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            HK${totalSpent.toLocaleString("en-HK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {isFullMonthAllCategories && (
          <div
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              capStatus.isExceeded
                ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                : capStatus.isWarning
                ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
            }`}
          >
            {capStatus.isExceeded
              ? `Over HK$${MONTHLY_TOTAL_SPENDING_CAP_HKD.toLocaleString()} monthly cap by HK$${Math.abs(capStatus.remaining).toFixed(2)}`
              : `HK$${capStatus.remaining.toFixed(2)} left of HK$${MONTHLY_TOTAL_SPENDING_CAP_HKD.toLocaleString()} monthly cap (${capStatus.percentUsed}%)`}
          </div>
        )}
      </div>
    </div>
  );
}
