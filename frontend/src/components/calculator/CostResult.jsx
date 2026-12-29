import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Calculator,
  Info,
  Layers,
  Loader2,
} from 'lucide-react'
import {
  formatCompactTokens,
  formatCurrency,
  formatNumber,
} from '../../utils/calculateCost'

/**
 * Displays the headline estimated monthly cost and key summary figures.
 * Receives the computed result object from Calculator.jsx via props.
 */
function CostResult({ result, hasErrors, isLoading = false }) {
  if (isLoading && !result) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Calculating estimate...
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          Sending workload details to the TokenPilot backend API.
        </p>
      </section>
    )
  }

  if (!result) {
    return (
      <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <Calculator className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          {hasErrors ? 'Fix validation errors to calculate' : 'Ready to estimate'}
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          {hasErrors
            ? 'Review the highlighted fields in the form and submit again to see your updated cost summary.'
            : 'Enter your monthly requests, token counts, and select an AI model to view estimated LLM costs.'}
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Estimated Monthly Cost
          </p>
          <p className="mt-1.5 text-4xl font-semibold tracking-tight tabular-nums text-slate-900">
            {formatCurrency(result.totalCost)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatCurrency(result.costPerRequest)} estimated per request &middot;{' '}
            {formatNumber(result.monthlyRequests)} requests / month
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 sm:items-end">
          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
            {result.model.name}
          </span>
          <span className="text-[11px] text-slate-400">
            {result.model.provider} (illustrative pricing)
          </span>
        </div>
      </div>

      {result.totalCost === 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            {result.monthlyRequests === 0
              ? 'Zero requests entered — estimated monthly spend is $0.00.'
              : 'Zero billable tokens entered — estimated monthly spend is $0.00.'}
          </span>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <ArrowDownToLine className="h-3.5 w-3.5 text-blue-600" />
            Input Cost
          </div>
          <p className="mt-1.5 text-lg font-semibold tabular-nums text-slate-900">
            {formatCurrency(result.inputCost)}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {result.inputCostShare.toFixed(1)}% of total
          </p>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <ArrowUpFromLine className="h-3.5 w-3.5 text-slate-700" />
            Output Cost
          </div>
          <p className="mt-1.5 text-lg font-semibold tabular-nums text-slate-900">
            {formatCurrency(result.outputCost)}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {result.outputCostShare.toFixed(1)}% of total
          </p>
        </div>

        <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Layers className="h-3.5 w-3.5 text-sky-600" />
            Total Tokens
          </div>
          <p className="mt-1.5 text-lg font-semibold tabular-nums text-slate-900">
            {formatCompactTokens(result.totalTokens)}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {formatNumber(result.totalTokens)} exact
          </p>
        </div>
      </div>
    </section>
  )
}

export default CostResult
