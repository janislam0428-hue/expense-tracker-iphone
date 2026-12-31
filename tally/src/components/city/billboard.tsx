import { formatMoney } from "@/lib/money";

type Row = { id: string; name: string; spentMinor: number; limitMinor: number | null };

/** The big screen in the middle of the city. */
export function Billboard({ period, top, total, currency }: { period: string; top: Row[]; total: number; currency: string }) {
  const money = (v: number) => formatMoney(v, currency, { decimals: false });
  return (
    <section aria-label="Top spending billboard">
      <div className="rounded-2xl border-[10px] border-[#3a3a44] bg-[#17171f] p-5 text-white shadow-2xl">
        <h2 className="text-[18px] font-medium text-[#ffd76a]">Top spending · {period}</h2>
        <p className="tabular text-[34px] font-bold">{money(total)}</p>
        {top.length === 0 ? (
          <p className="mt-2 text-[17px] text-white/70">No confirmed spending yet.</p>
        ) : (
          <ol className="divide-y divide-white/10">
            {top.map((c, i) => {
              const diff = c.limitMinor === null ? null : c.spentMinor - c.limitMinor;
              return (
                <li key={c.id} className="flex items-center gap-3 py-2">
                  <span className="w-4 text-[16px] text-white/50">{i + 1}</span>
                  <span className={`min-w-0 flex-1 truncate ${i === 0 ? "text-[22px] font-semibold" : "text-[18px]"}`}>{c.name}</span>
                  <span className="tabular text-right">
                    <span className="block text-[18px] font-medium">{money(c.spentMinor)}</span>
                    {diff === null ? (
                      <span className="block text-[14px] text-white/60">{total > 0 ? Math.round((c.spentMinor / total) * 100) : 0}% of total</span>
                    ) : (
                      <span className={`block text-[14px] ${diff > 0 ? "text-[#ff9b9b]" : "text-[#9be7b0]"}`}>
                        {money(Math.abs(diff))} {diff > 0 ? "over" : "under"}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-2 text-center text-[15px] text-white/60">Tap for all charts</p>
      </div>
      <div className="mx-auto h-10 w-1/2 border-x-[10px] border-[#3a3a44]" aria-hidden />
    </section>
  );
}
