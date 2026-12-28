import { Award } from 'lucide-react'
import { formatCurrency } from '../../utils/calculateCost'

/**
 * Responsive card view for comparing selected AI models side by side.
 * Highlights the lowest-cost model(s) when non-zero costs are calculated.
 */
function ComparisonCards({ results, lowestCost, hasDistinctCheapest, isTie }) {
  return (
    <section aria-label="Model cost cards">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">
          Model Cost Cards
        </h2>
        <span className="text-xs text-slate-500">
          Sorted lowest to highest estimated cost
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map((entry) => {
          const isCheapest =
            hasDistinctCheapest && entry.totalCost === lowestCost
          const costDelta =
            hasDistinctCheapest && entry.totalCost > lowestCost
              ? entry.totalCost - lowestCost
              : 0

          return (
            <article
              key={entry.model.id}
              className={`flex flex-col rounded-xl border p-5 shadow-xs transition-colors ${
                isCheapest
                  ? 'border-emerald-300 bg-emerald-50/40 ring-1 ring-emerald-200'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-slate-900">
                    {entry.model.name}
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    {entry.model.provider} &middot; {entry.model.tier}
                  </p>
                </div>

                {isCheapest && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    <Award className="h-3 w-3" />
                    {isTie ? 'Lowest (Tied)' : 'Cheapest'}
                  </span>
                )}
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  Total Estimated Cost
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
                  {formatCurrency(entry.totalCost)}
                </p>
                <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                  {isCheapest
                    ? isTie
                      ? 'Tied for lowest monthly cost'
                      : 'Lowest cost among selected models'
                    : costDelta > 0
                      ? `+${formatCurrency(costDelta)} more than cheapest`
                      : 'Monthly estimate'}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-4 text-xs">
                <div>
                  <p className="text-slate-500">Input / 1M</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-slate-900">
                    ${entry.model.inputPricePerMillion.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Output / 1M</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-slate-900">
                    ${entry.model.outputPricePerMillion.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Est. Input Cost</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-blue-700">
                    {formatCurrency(entry.inputCost)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Est. Output Cost</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-slate-900">
                    {formatCurrency(entry.outputCost)}
                  </p>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ComparisonCards
