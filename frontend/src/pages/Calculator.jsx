import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, Info, RefreshCw } from 'lucide-react'
import Button from '../components/common/Button'
import CalculatorForm from '../components/calculator/CalculatorForm'
import CostBreakdown from '../components/calculator/CostBreakdown'
import CostResult from '../components/calculator/CostResult'
import {
  estimateWorkloadCost,
  fetchModels,
  getApiErrorMessage,
  getApiFieldErrors,
  isRequestCanceled,
  toApiNumericValue,
} from '../services/api'

const INITIAL_WORKLOAD = {
  monthlyRequests: '100000',
  inputTokensPerRequest: '1000',
  outputTokensPerRequest: '500',
}

/**
 * LLM Workload Cost Calculator page.
 * Loads model pricing from GET /api/models and calculates costs through
 * POST /api/calculator/estimate using the shared Axios client.
 */
function Calculator() {
  const [models, setModels] = useState([])
  const [defaultModelId, setDefaultModelId] = useState('')
  const [isLoadingModels, setIsLoadingModels] = useState(true)
  const [modelsError, setModelsError] = useState('')

  const [values, setValues] = useState({
    ...INITIAL_WORKLOAD,
    modelId: '',
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [result, setResult] = useState(null)
  const [isCalculating, setIsCalculating] = useState(false)

  const modelsAbortRef = useRef(null)
  const estimateAbortRef = useRef(null)

  const runCalculation = useCallback(async (nextValues) => {
    // Cancel any previous in-flight estimate request to avoid race conditions.
    if (estimateAbortRef.current) {
      estimateAbortRef.current.abort()
    }

    const controller = new AbortController()
    estimateAbortRef.current = controller

    setIsCalculating(true)
    setApiError('')

    try {
      const estimate = await estimateWorkloadCost(
        {
          modelId: nextValues.modelId,
          requests: toApiNumericValue(nextValues.monthlyRequests),
          inputTokens: toApiNumericValue(nextValues.inputTokensPerRequest),
          outputTokens: toApiNumericValue(nextValues.outputTokensPerRequest),
        },
        { signal: controller.signal },
      )

      setErrors({})
      setResult(estimate)
    } catch (error) {
      if (isRequestCanceled(error)) {
        return
      }

      const fieldErrors = getApiFieldErrors(error)

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors)
        setApiError('')
      } else {
        setErrors({})
        setApiError(getApiErrorMessage(error))
      }

      setResult(null)
    } finally {
      if (estimateAbortRef.current === controller) {
        estimateAbortRef.current = null
        setIsCalculating(false)
      }
    }
  }, [])

  const executeLoadModels = useCallback(
    async ({ resetLoading = false } = {}) => {
      if (modelsAbortRef.current) {
        modelsAbortRef.current.abort()
      }

      const controller = new AbortController()
      modelsAbortRef.current = controller

      if (resetLoading) {
        setIsLoadingModels(true)
        setModelsError('')
        setApiError('')
      }

      try {
        const data = await fetchModels({ signal: controller.signal })
        setModels(data.models)

        if (data.models.length === 0) {
          setDefaultModelId('')
          setValues((prevValues) => ({ ...prevValues, modelId: '' }))
          setResult(null)
          return
        }

        const initialModelId = data.defaultModelId || data.models[0].id
        const initialValues = {
          ...INITIAL_WORKLOAD,
          modelId: initialModelId,
        }

        setDefaultModelId(initialModelId)
        setValues(initialValues)
        await runCalculation(initialValues)
      } catch (error) {
        if (isRequestCanceled(error)) {
          return
        }

        setModels([])
        setDefaultModelId('')
        setResult(null)
        setModelsError(getApiErrorMessage(error))
      } finally {
        if (modelsAbortRef.current === controller) {
          modelsAbortRef.current = null
          setIsLoadingModels(false)
        }
      }
    },
    [runCalculation],
  )

  const loadModels = useCallback(() => {
    executeLoadModels({ resetLoading: true })
  }, [executeLoadModels])

  useEffect(() => {
    const timer = setTimeout(() => {
      executeLoadModels({ resetLoading: false })
    }, 0)

    return () => {
      clearTimeout(timer)
      if (modelsAbortRef.current) {
        modelsAbortRef.current.abort()
      }
      if (estimateAbortRef.current) {
        estimateAbortRef.current.abort()
      }
    }
  }, [executeLoadModels])

  function handleFieldChange(event) {
    const { name, value } = event.target
    const nextValues = {
      ...values,
      [name]: value,
    }

    setValues(nextValues)
    setApiError('')

    // Immediately recalculate on model switch so pricing updates from the API.
    if (name === 'modelId' && value) {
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

    // Guard against repeated submissions while a request is already running.
    if (isCalculating || isLoadingModels || models.length === 0) {
      return
    }

    runCalculation(values)
  }

  function handleReset() {
    if (isCalculating || isLoadingModels || models.length === 0) {
      return
    }

    const resetValues = {
      ...INITIAL_WORKLOAD,
      modelId: defaultModelId || models[0]?.id || '',
    }

    setValues(resetValues)
    setErrors({})
    setApiError('')
    runCalculation(resetValues)
  }

  const hasErrors = Object.keys(errors).length > 0 || Boolean(apiError)
  const hasEmptyModels = !isLoadingModels && !modelsError && models.length === 0

  return (
    <div className="space-y-6">
      {/* Clear illustrative pricing notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p className="leading-relaxed">
          <span className="font-semibold">Illustrative pricing:</span> Model
          rates and cost calculations are served by the TokenPilot Express API
          using static demonstration values (USD per 1M tokens) — not live
          provider API pricing.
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
          Powered by Express API
        </span>
      </div>

      {/* Model fetch error banner */}
      {modelsError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3.5 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Could not load AI models</p>
              <p className="mt-0.5 text-xs text-rose-700">{modelsError}</p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={loadModels}
            className="w-fit shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Empty model catalog warning */}
      {hasEmptyModels && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">No AI models available</p>
              <p className="mt-0.5 text-xs text-amber-800">
                The backend returned an empty model pricing catalog. Add models
                on the server and retry.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={loadModels}
            className="w-fit shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      )}

      {/* Estimate API error banner (network, timeout, server errors) */}
      {apiError && !modelsError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3.5 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Cost calculation failed</p>
              <p className="mt-0.5 text-xs text-rose-700">{apiError}</p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => runCalculation(values)}
            disabled={isCalculating}
            className="w-fit shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </Button>
        </div>
      )}

      {/* Responsive 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <CalculatorForm
            values={values}
            errors={errors}
            models={models}
            isLoadingModels={isLoadingModels}
            isCalculating={isCalculating}
            onFieldChange={handleFieldChange}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-7">
          <CostResult
            result={result}
            hasErrors={hasErrors}
            isLoading={isLoadingModels || isCalculating}
          />
          <CostBreakdown result={result} />
        </div>
      </div>
    </div>
  )
}

export default Calculator
