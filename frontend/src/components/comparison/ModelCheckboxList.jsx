import { Check } from 'lucide-react'
import Button from '../common/Button'

/**
 * Multi-select checkbox grid allowing users to pick which AI models to compare.
 */
function ModelCheckboxList({
  models,
  selectedIds,
  onToggleModel,
  onSelectAll,
  onClearAll,
}) {
  const allSelected = selectedIds.length === models.length
  const noneSelected = selectedIds.length === 0

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Select AI Models
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Choose at least 2 models to compare estimated monthly costs side by
            side ({selectedIds.length} of {models.length} selected).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onSelectAll}
            disabled={allSelected}
          >
            Select All
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            disabled={noneSelected}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {models.map((model) => {
          const isSelected = selectedIds.includes(model.id)

          return (
            <label
              key={model.id}
              className={`group relative flex cursor-pointer flex-col rounded-xl border p-3.5 transition-colors ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleModel(model.id)}
                className="sr-only"
              />

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {model.name}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">
                    {model.provider} &middot; {model.tier}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 bg-white text-transparent group-hover:border-slate-400'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-[11px] tabular-nums text-slate-600">
                <span>In: ${model.inputPricePerMillion.toFixed(2)}/1M</span>
                <span>Out: ${model.outputPricePerMillion.toFixed(2)}/1M</span>
              </div>
            </label>
          )
        })}
      </div>
    </section>
  )
}

export default ModelCheckboxList
