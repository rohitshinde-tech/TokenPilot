import { Award } from 'lucide-react'
import { formatCurrency } from '../../utils/calculateCost'

/**
 * Responsive side-by-side comparison table for all selected AI models.
 */
function ComparisonTable({ results, lowestCost, hasDistinctCheapest, isTie }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Detailed Comparison Table
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Illustrative per-1M pricing and monthly cost estimates calculated
            for your workload
          </p>
        </div>
        <span className="w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          {results.length} models compared
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-5 py-3 sm:px-6">Model</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3 text-right">Input / 1M</th>
              <th className="px-4 py-3 text-right">Output / 1M</th>
              <th className="px-4 py-3 text-right">Est. Input Cost</th>
              <th className="px-4 py-3 text-right">Est. Output Cost</th>
              <th className="px-5 py-3 text-right sm:px-6">Total Cost</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {results.map((entry) => {
              const isCheapest =
                hasDistinctCheapest && entry.totalCost === lowestCost

              return (
                <tr
                  key={entry.model.id}
                  className={
                    isCheapest
                      ? 'bg-emerald-50/50 transition-colors hover:bg-emerald-50'
                      : 'transition-colors hover:bg-slate-50/80'
                  }
                >
                  <td className="px-5 py-3.5 sm:px-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {entry.model.name}
                      </span>
                      {isCheapest && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                          <Award className="h-3 w-3" />
                          {isTie ? 'Lowest (Tied)' : 'Cheapest'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {entry.model.provider}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-slate-600">
                    ${entry.model.inputPricePerMillion.toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-slate-600">
                    ${entry.model.outputPricePerMillion.toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-blue-700">
                    {formatCurrency(entry.inputCost)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">
                    {formatCurrency(entry.outputCost)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-slate-900 sm:px-6">
                    {formatCurrency(entry.totalCost)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 sm:px-6">
        <p className="text-xs text-slate-500">
          Rates are illustrative static values (USD per 1M tokens) — not live
          provider pricing.
        </p>
      </div>
    </section>
  )
}

export default ComparisonTable
