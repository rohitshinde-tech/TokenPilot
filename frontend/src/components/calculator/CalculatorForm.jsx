import { AlertCircle, Calculator, Loader2, RotateCcw } from 'lucide-react'
import Button from '../common/Button'
import ModelSelector from './ModelSelector'

function NumberField({
  id,
  name,
  label,
  hint,
  placeholder,
  value,
  onChange,
  error,
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
      </div>

      <input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-11 w-full rounded-lg border bg-white px-3.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
        }`}
      />

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Controlled form for entering monthly LLM workload parameters.
 * Uses noValidate so custom React validation messages render consistently.
 */
function CalculatorForm({
  values,
  errors,
  models,
  isLoadingModels = false,
  isCalculating = false,
  onFieldChange,
  onSubmit,
  onReset,
}) {
  const canSubmit = !isLoadingModels && !isCalculating && models.length > 0
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Workload Parameters
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Enter expected monthly usage and choose a model to estimate cost.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-5">
        <NumberField
          id="monthly-requests"
          name="monthlyRequests"
          label="Monthly Requests"
          hint="API calls per month"
          placeholder="e.g. 100000"
          value={values.monthlyRequests}
          onChange={onFieldChange}
          error={errors.monthlyRequests}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <NumberField
            id="input-tokens"
            name="inputTokensPerRequest"
            label="Input Tokens / Request"
            hint="Prompt size"
            placeholder="e.g. 1000"
            value={values.inputTokensPerRequest}
            onChange={onFieldChange}
            error={errors.inputTokensPerRequest}
          />

          <NumberField
            id="output-tokens"
            name="outputTokensPerRequest"
            label="Output Tokens / Request"
            hint="Response size"
            placeholder="e.g. 500"
            value={values.outputTokensPerRequest}
            onChange={onFieldChange}
            error={errors.outputTokensPerRequest}
          />
        </div>

        <ModelSelector
          models={models}
          value={values.modelId}
          onChange={onFieldChange}
          error={errors.modelId}
          isLoading={isLoadingModels}
          disabled={isCalculating}
        />

        <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-5 sm:flex-row">
          <Button
            type="submit"
            variant="primary"
            disabled={!canSubmit}
            className="flex-1"
          >
            {isCalculating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4" />
                Calculate Cost
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onReset}
            disabled={isLoadingModels || isCalculating}
            className="sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </form>
    </section>
  )
}

export default CalculatorForm
