import { AlertCircle, ChevronDown } from 'lucide-react'

/**
 * Controlled dropdown for selecting an AI model and viewing its illustrative rates.
 */
function ModelSelector({
  models,
  value,
  onChange,
  error,
  isLoading = false,
  disabled = false,
}) {
  const selectedModel = models.find((model) => model.id === value)
  const isDisabled = disabled || isLoading || models.length === 0

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="calculator-model"
          className="text-sm font-medium text-slate-700"
        >
          AI Model
        </label>
        <span className="text-[11px] font-medium text-slate-400">
          Illustrative USD / 1M tokens
        </span>
      </div>

      <div className="relative">
        <select
          id="calculator-model"
          name="modelId"
          value={value}
          onChange={onChange}
          disabled={isDisabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'calculator-model-error' : undefined}
          className={`h-11 w-full appearance-none rounded-lg border bg-white pr-10 pl-3.5 text-sm font-medium text-slate-900 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
            error
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
          }`}
        >
          <option value="">
            {isLoading
              ? 'Loading models from API...'
              : models.length === 0
                ? 'No models available'
                : 'Select an AI model...'}
          </option>
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name} ({model.provider}) — ${model.inputPricePerMillion.toFixed(2)} in / ${model.outputPricePerMillion.toFixed(2)} out
            </option>
          ))}
        </select>

        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>

      {error && (
        <p
          id="calculator-model-error"
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      {selectedModel && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900">
                {selectedModel.name}
              </p>
              <p className="text-[11px] text-slate-500">
                {selectedModel.provider} &middot; {selectedModel.tier}
              </p>
            </div>
            <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
              Illustrative
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {selectedModel.description}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-2.5">
            <div>
              <p className="text-[11px] text-slate-500">Input rate</p>
              <p className="text-sm font-semibold tabular-nums text-slate-900">
                ${selectedModel.inputPricePerMillion.toFixed(2)}
                <span className="ml-1 text-[11px] font-normal text-slate-500">
                  / 1M
                </span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Output rate</p>
              <p className="text-sm font-semibold tabular-nums text-slate-900">
                ${selectedModel.outputPricePerMillion.toFixed(2)}
                <span className="ml-1 text-[11px] font-normal text-slate-500">
                  / 1M
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ModelSelector
