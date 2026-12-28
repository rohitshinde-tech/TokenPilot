import { AlertCircle, RotateCcw } from 'lucide-react'
import Button from '../common/Button'

function WorkloadInput({ id, name, label, hint, placeholder, value, onChange, error }) {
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
 * Controlled workload input panel shared across all selected models.
 * Any valid edit updates comparison results immediately.
 */
function WorkloadControls({ values, errors, onFieldChange, onReset }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Workload
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Adjust usage assumptions — all selected models recalculate live.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={onReset} className="w-fit">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <WorkloadInput
          id="compare-monthly-requests"
          name="monthlyRequests"
          label="Monthly Requests"
          hint="API calls / month"
          placeholder="e.g. 100000"
          value={values.monthlyRequests}
          onChange={onFieldChange}
          error={errors.monthlyRequests}
        />

        <WorkloadInput
          id="compare-input-tokens"
          name="inputTokensPerRequest"
          label="Input Tokens / Request"
          hint="Prompt size"
          placeholder="e.g. 1000"
          value={values.inputTokensPerRequest}
          onChange={onFieldChange}
          error={errors.inputTokensPerRequest}
        />

        <WorkloadInput
          id="compare-output-tokens"
          name="outputTokensPerRequest"
          label="Output Tokens / Request"
          hint="Response size"
          placeholder="e.g. 500"
          value={values.outputTokensPerRequest}
          onChange={onFieldChange}
          error={errors.outputTokensPerRequest}
        />
      </div>
    </section>
  )
}

export default WorkloadControls
