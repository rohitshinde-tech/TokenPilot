import { useState } from 'react'
import { Info } from 'lucide-react'
import CalculatorForm from '../components/calculator/CalculatorForm'
import CostBreakdown from '../components/calculator/CostBreakdown'
import CostResult from '../components/calculator/CostResult'
import { DEFAULT_MODEL_ID, MODEL_PRICING } from '../data/modelPricing'
import {
  calculateWorkloadCost,
  validateCalculatorInputs,
} from '../utils/calculateCost'

const INITIAL_VALUES = {
  monthlyRequests: '100000',
  inputTokensPerRequest: '1000',
  outputTokensPerRequest: '500',
  modelId: DEFAULT_MODEL_ID,
}

function computeInitialResult() {
  const validation = validateCalculatorInputs(INITIAL_VALUES)
  return validation.isValid ? calculateWorkloadCost(validation.parsed) : null
}

/**
 * LLM Workload Cost Calculator page.
 * Holds form state, validation errors, and calculated result; delegates
 * rendering to CalculatorForm, CostResult, and CostBreakdown via props.
 */
function Calculator() {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [result, setResult] = useState(computeInitialResult)

  function runCalculation(nextValues) {
    const validation = validateCalculatorInputs(nextValues)

    if (!validation.isValid) {
      setErrors(validation.errors)
      setResult(null)
      return
    }

    setErrors({})
    setResult(calculateWorkloadCost(validation.parsed))
  }

  function handleFieldChange(event) {
    const { name, value } = event.target
    const nextValues = {
      ...values,
      [name]: value,
    }

    setValues(nextValues)

    // Immediately recalculate when switching models so pricing updates live.
    if (name === 'modelId') {
      runCalculation(nextValues)
      return
    }

    // Clear the edited field's error while the user corrects it.
    if (errors[name]) {
      setErrors((prevErrors) => {
        const updatedErrors = { ...prevErrors }
        delete updatedErrors[name]
        return updatedErrors
      })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    runCalculation(values)
  }

  function handleReset() {
    setValues(INITIAL_VALUES)
    setErrors({})
    setResult(computeInitialResult())
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <div className="space-y-6">
      {/* Clear illustrative pricing notice matching Dashboard banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p className="leading-relaxed">
          <span className="font-semibold">Illustrative pricing:</span> All model
          rates are static demonstration values (USD per 1M tokens) used for
          frontend estimation only — no backend, database, or live provider API
          is connected.
        </p>
      </div>

      {/* Page heading */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            LLM Workload Cost Calculator
          </h2>
          <p className="text-sm text-slate-500">
            Estimate monthly input, output, and total API costs for your
            expected traffic.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400">
          Frontend calculation only
        </span>
      </div>

      {/* Responsive 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <CalculatorForm
            values={values}
            errors={errors}
            models={MODEL_PRICING}
            onFieldChange={handleFieldChange}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-7">
          <CostResult result={result} hasErrors={hasErrors} />
          <CostBreakdown result={result} />
        </div>
      </div>
    </div>
  )
}

export default Calculator
