"use client";

import { useMemo, useState, useTransition } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TxListHeader, TxRow, type TxRowData } from "@/components/app/tx-row";
import { formatMoney } from "@/lib/money";
import { MONTHLY_TOTAL_SPENDING_CAP_HKD, evaluateMonthlyCap } from "@/lib/reference/subcategories";
import { formatInZone } from "@/lib/time";
import { addTransaction, updateTransaction, deleteTransaction } from "./actions";

type Option = { id: string; name: string };
type CategoryOption = { id: string; name: string; children?: Option[] };

export function TransactionsView({
  initialTransactions,
  categories,
  sources,
  zone,
  currency,
}: {
  initialTransactions: TxRowData[];
  categories: CategoryOption[];
  sources: Option[];
  purposes?: Option[];
  zone: string;
  currency: string;
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [selectedSubcat, setSelectedSubcat] = useState<string>("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TxRowData | null>(null);

  const [modalCategoryId, setModalCategoryId] = useState<string>(categories[0]?.id ?? "");
  const [modalSubcategoryId, setModalSubcategoryId] = useState<string>("none");
  const [pending, startTransition] = useTransition();

  const activeModalCategory = categories.find((c) => c.id === modalCategoryId);
  const modalSubcategories = activeModalCategory?.children ?? [];

  const openAddModal = () => {
    setModalCategoryId(categories[0]?.id ?? "");
    setModalSubcategoryId("none");
    setIsAddOpen(true);
  };

  const openEditModal = (tx: TxRowData) => {
    setModalCategoryId(tx.categoryId ?? "none");
    setModalSubcategoryId(tx.subcategoryId ?? "none");
    setEditingTx(tx);
  };

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    for (const t of transactions) {
      months.add(formatInZone(t.occurredAt, "yyyy-MM", zone));
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [transactions, zone]);

  const subcategoryFilterOptions = useMemo(() => {
    if (selectedCat !== "all") {
      const cat = categories.find((c) => c.name === selectedCat);
      return (cat?.children ?? []).map((s) => ({ id: s.id, name: s.name }));
    }
    const seen = new Set<string>();
    const allSubs: Option[] = [];
    for (const c of categories) {
      for (const s of c.children ?? []) {
        if (!seen.has(s.name)) {
          seen.add(s.name);
          allSubs.push({ id: s.id, name: s.name });
        }
      }
    }
    return allSubs.sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, selectedCat]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const txDay = formatInZone(t.occurredAt, "yyyy-MM-dd", zone);
      if (dateFrom || dateTo) {
        if (dateFrom && txDay < dateFrom) return false;
        if (dateTo && txDay > dateTo) return false;
      } else if (selectedMonth !== "all") {
        if (!txDay.startsWith(selectedMonth)) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchMerchant = t.merchant.toLowerCase().includes(q);
        const matchDesc = t.description?.toLowerCase().includes(q) ?? false;
        const matchNotes = t.notes?.toLowerCase().includes(q) ?? false;
        const matchSub = t.subcategory?.name.toLowerCase().includes(q) ?? false;
        if (!matchMerchant && !matchDesc && !matchNotes && !matchSub) return false;
      }
      if (selectedCat !== "all" && t.category?.name !== selectedCat) {
        return false;
      }
      if (selectedSubcat !== "all" && t.subcategory?.name !== selectedSubcat) {
        return false;
      }
      if (selectedSource !== "all" && t.source.name !== selectedSource) {
        return false;
      }
      return true;
    });
  }, [transactions, zone, dateFrom, dateTo, selectedMonth, search, selectedCat, selectedSubcat, selectedSource]);

  const filteredSpendingMinor = useMemo(
    () =>
      filtered.reduce((sum, t) => (t.type === "expense" ? sum + t.amountMinor : sum), 0),
    [filtered],
  );

  const isFullMonthAllCategories =
    selectedMonth !== "all" &&
    !dateFrom &&
    !dateTo &&
    selectedCat === "all" &&
    selectedSubcat === "all" &&
    selectedSource === "all" &&
    !search.trim();

  const monthlyCapStatus = evaluateMonthlyCap(filteredSpendingMinor / 100);
  const hasActiveFilters = Boolean(
    search ||
      selectedMonth !== "all" ||
      dateFrom ||
      dateTo ||
      selectedCat !== "all" ||
      selectedSubcat !== "all" ||
      selectedSource !== "all",
  );

  const handleDelete = (id: string, merchant: string) => {
    if (!confirm(`Delete transaction for ${merchant}?`)) return;
    startTransition(async () => {
      const res = await deleteTransaction(id);
      if (res?.ok) {
        setTransactions((prev) => prev.filter((t) => t.id !== id));
        toast.success(res.ok);
      } else if (res?.error) {
        toast.error(res.error);
      }
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[180px] flex-1 sm:max-w-[240px]">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" aria-hidden />
              <Input
                placeholder="Search merchant or notes…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9"
              />
            </div>

            <Select
              value={selectedMonth}
              onValueChange={(val) => {
                setSelectedMonth(val);
                setDateFrom("");
                setDateTo("");
              }}
            >
              <SelectTrigger className="w-[130px] h-9">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Months</SelectItem>
                {availableMonths.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1.5">
              <Input
                type="date"
                aria-label="From date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setSelectedMonth("all");
                }}
                className="h-9 w-[142px] text-[12.5px]"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input
                type="date"
                aria-label="To date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setSelectedMonth("all");
                }}
                className="h-9 w-[142px] text-[12.5px]"
              />
            </div>
          </div>

          <Button onClick={openAddModal} className="h-9 gap-1.5 shrink-0">
            <Plus className="size-4" />
            Add transaction
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={selectedCat}
            onValueChange={(val) => {
              setSelectedCat(val);
              setSelectedSubcat("all");
            }}
          >
            <SelectTrigger className="w-[150px] h-9">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedSubcat} onValueChange={setSelectedSubcat}>
            <SelectTrigger className="w-[165px] h-9">
              <SelectValue placeholder="Subcategory" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subcategories</SelectItem>
              {subcategoryFilterOptions.map((sub) => (
                <SelectItem key={sub.name} value={sub.name}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedSource} onValueChange={setSelectedSource}>
            <SelectTrigger className="w-[135px] h-9">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sources</SelectItem>
              {sources.map((s) => (
                <SelectItem key={s.id} value={s.name}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedMonth("all");
                setDateFrom("");
                setDateTo("");
                setSelectedCat("all");
                setSelectedSubcat("all");
                setSelectedSource("all");
              }}
              className="text-muted-foreground text-[12.5px]"
            >
              Reset
            </Button>
          )}
        </div>

        {/* Filtered spending total & monthly HK$5,000 cap status */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
          <div className="text-[13px] text-muted-foreground">
            Filtered spending ({filtered.length} transaction{filtered.length === 1 ? "" : "s"}):{" "}
            <strong className="text-[15px] font-semibold text-foreground tabular">
              {formatMoney(filteredSpendingMinor, currency)}
            </strong>
          </div>
          {isFullMonthAllCategories && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium tabular ${
                monthlyCapStatus.isExceeded
                  ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                  : monthlyCapStatus.isWarning
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
              }`}
            >
              {monthlyCapStatus.isExceeded
                ? `Over $${MONTHLY_TOTAL_SPENDING_CAP_HKD.toLocaleString()} monthly cap by $${Math.abs(monthlyCapStatus.remaining).toFixed(2)}`
                : `$${monthlyCapStatus.remaining.toFixed(2)} left of $${MONTHLY_TOTAL_SPENDING_CAP_HKD.toLocaleString()} cap (${monthlyCapStatus.percentUsed}%)`}
            </span>
          )}
        </div>
      </div>

      {/* Add Transaction Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[420px] rounded-xl border border-border bg-background p-5 shadow-xl animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-[16px] font-semibold">New Transaction</h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              action={async (formData) => {
                if (modalCategoryId && modalCategoryId !== "none") {
                  formData.set("categoryId", modalCategoryId);
                } else {
                  formData.delete("categoryId");
                }
                if (modalSubcategoryId && modalSubcategoryId !== "none") {
                  formData.set("subcategoryId", modalSubcategoryId);
                } else {
                  formData.delete("subcategoryId");
                }
                const res = await addTransaction(undefined, formData);
                if (res?.ok) {
                  toast.success(res.ok);
                  setIsAddOpen(false);
                  window.location.reload();
                } else if (res?.error) {
                  toast.error(res.error);
                }
              }}
              className="mt-4 flex flex-col gap-3.5"
            >
              <div className="grid gap-1">
                <Label htmlFor="merchant" className="text-[13px]">
                  Merchant / Payee *
                </Label>
                <Input id="merchant" name="merchant" required placeholder="e.g. Starbucks, KMB, Wellcome" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <Label htmlFor="amount" className="text-[13px]">
                    Amount ({currency}) *
                  </Label>
                  <Input id="amount" name="amount" required inputMode="decimal" placeholder="e.g. 48.00" />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="type" className="text-[13px]">
                    Type
                  </Label>
                  <Select name="type" defaultValue="expense">
                    <SelectTrigger id="type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="top_up">Top up</SelectItem>
                      <SelectItem value="refund">Refund</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-1">
                <Label htmlFor="occurredAt" className="text-[13px]">
                  Date &amp; Time
                </Label>
                <Input
                  id="occurredAt"
                  name="occurredAt"
                  type="datetime-local"
                  defaultValue={formatInZone(new Date(), "yyyy-MM-dd'T'HH:mm", zone)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <Label htmlFor="sourceId" className="text-[13px]">
                    Payment Source *
                  </Label>
                  <Select name="sourceId" defaultValue={sources[0]?.id}>
                    <SelectTrigger id="sourceId" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sources.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1">
                  <Label htmlFor="categoryId" className="text-[13px]">
                    Category
                  </Label>
                  <Select
                    value={modalCategoryId}
                    onValueChange={(val) => {
                      setModalCategoryId(val);
                      setModalSubcategoryId("none");
                    }}
                  >
                    <SelectTrigger id="categoryId" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Uncategorised</SelectItem>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {modalSubcategories.length > 0 && (
                <div className="grid gap-1">
                  <Label htmlFor="subcategoryId" className="text-[13px]">
                    Subcategory (optional)
                  </Label>
                  <Select value={modalSubcategoryId} onValueChange={setModalSubcategoryId}>
                    <SelectTrigger id="subcategoryId" className="w-full">
                      <SelectValue placeholder="Not specified" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not specified</SelectItem>
                      {modalSubcategories.map((sub) => (
                        <SelectItem key={sub.id} value={sub.id}>
                          {sub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid gap-1">
                <Label htmlFor="notes" className="text-[13px]">
                  Details / Notes (optional)
                </Label>
                <Input id="notes" name="notes" placeholder="e.g. Lunch with colleagues" />
              </div>

              <div className="mt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Transaction</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Transaction Modal */}
      {editingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[420px] rounded-xl border border-border bg-background p-5 shadow-xl animate-in fade-in-50 zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-[16px] font-semibold">Edit Transaction</h3>
              <button
                type="button"
                onClick={() => setEditingTx(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              action={async (formData) => {
                formData.set("id", editingTx.id);
                if (modalCategoryId && modalCategoryId !== "none") {
                  formData.set("categoryId", modalCategoryId);
                } else {
                  formData.delete("categoryId");
                }
                if (modalSubcategoryId && modalSubcategoryId !== "none") {
                  formData.set("subcategoryId", modalSubcategoryId);
                } else {
                  formData.delete("subcategoryId");
                }
                const res = await updateTransaction(undefined, formData);
                if (res?.ok) {
                  toast.success(res.ok);
                  setEditingTx(null);
                  window.location.reload();
                } else if (res?.error) {
                  toast.error(res.error);
                }
              }}
              className="mt-4 flex flex-col gap-3.5"
            >
              <div className="grid gap-1">
                <Label htmlFor="edit-merchant" className="text-[13px]">
                  Merchant / Name *
                </Label>
                <Input
                  id="edit-merchant"
                  name="merchant"
                  required
                  defaultValue={editingTx.merchant}
                  placeholder="e.g. Starbucks, Bus, MTR"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <Label htmlFor="edit-amount" className="text-[13px]">
                    Amount ({currency}) *
                  </Label>
                  <Input
                    id="edit-amount"
                    name="amount"
                    required
                    inputMode="decimal"
                    defaultValue={(editingTx.amountMinor / 100).toFixed(2)}
                  />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="edit-type" className="text-[13px]">
                    Type
                  </Label>
                  <Select name="type" defaultValue={editingTx.type}>
                    <SelectTrigger id="edit-type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="top_up">Top up</SelectItem>
                      <SelectItem value="refund">Refund</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-1">
                <Label htmlFor="edit-occurredAt" className="text-[13px]">
                  Date &amp; Time
                </Label>
                <Input
                  id="edit-occurredAt"
                  name="occurredAt"
                  type="datetime-local"
                  defaultValue={formatInZone(editingTx.occurredAt, "yyyy-MM-dd'T'HH:mm", zone)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <Label htmlFor="edit-sourceId" className="text-[13px]">
                    Payment Source *
                  </Label>
                  <Select
                    name="sourceId"
                    defaultValue={
                      editingTx.sourceId ??
                      sources.find((s) => s.name === editingTx.source.name)?.id ??
                      sources[0]?.id
                    }
                  >
                    <SelectTrigger id="edit-sourceId" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sources.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1">
                  <Label htmlFor="edit-categoryId" className="text-[13px]">
                    Category
                  </Label>
                  <Select
                    value={modalCategoryId}
                    onValueChange={(val) => {
                      setModalCategoryId(val);
                      setModalSubcategoryId("none");
                    }}
                  >
                    <SelectTrigger id="edit-categoryId" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Uncategorised</SelectItem>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {modalSubcategories.length > 0 && (
                <div className="grid gap-1">
                  <Label htmlFor="edit-subcategoryId" className="text-[13px]">
                    Subcategory (optional)
                  </Label>
                  <Select value={modalSubcategoryId} onValueChange={setModalSubcategoryId}>
                    <SelectTrigger id="edit-subcategoryId" className="w-full">
                      <SelectValue placeholder="Not specified" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not specified</SelectItem>
                      {modalSubcategories.map((sub) => (
                        <SelectItem key={sub.id} value={sub.id}>
                          {sub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid gap-1">
                <Label htmlFor="edit-notes" className="text-[13px]">
                  Details / Notes (optional)
                </Label>
                <Input
                  id="edit-notes"
                  name="notes"
                  defaultValue={[editingTx.description, editingTx.notes].filter(Boolean).join(" · ")}
                  placeholder="Optional detail or note"
                />
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const target = editingTx;
                    setEditingTx(null);
                    handleDelete(target.id, target.merchant);
                  }}
                  className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                  Delete
                </Button>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setEditingTx(null)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Changes</Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction List */}
      <div>
        <TxListHeader showActions />
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No transactions match your search or filter.
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((t) => (
              <TxRow
                key={t.id}
                tx={t}
                zone={zone}
                actions={
                  <>
                    <button
                      type="button"
                      title="Edit transaction"
                      disabled={pending}
                      onClick={() => openEditModal(t)}
                      className="grid size-8 place-items-center rounded-md border border-border/60 bg-background text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Delete transaction"
                      disabled={pending}
                      onClick={() => handleDelete(t.id, t.merchant)}
                      className="grid size-8 place-items-center rounded-md border border-border/60 bg-background text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </>
                }
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
