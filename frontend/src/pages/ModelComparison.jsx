import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  Award,
  GitCompareArrows,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import Button from '../components/common/Button'
import ComparisonCards from '../components/comparison/ComparisonCards'
import ComparisonChart from '../components/comparison/ComparisonChart'
import ComparisonTable from '../components/comparison/ComparisonTable'
import ModelCheckboxList from '../components/comparison/ModelCheckboxList'
import WorkloadControls from '../components/comparison/WorkloadControls'
import {
  estimateWorkloadCost,
  fetchModels,
  getApiErrorMessage,
  getApiFieldErrors,
  isRequestCanceled,
  toApiNumericValue,
} from '../services/api'
import { formatCurrency } from '../utils/calculateCost'

const INITIAL_WORKLOAD = {
  monthlyRequests: '100000',
  inputTokensPerRequest: '1000',
  outputTokensPerRequest: '500',
}

const PREFERRED_INITIAL_IDS = [
  'gpt-4.1-mini',
  'gpt-4.1',
  'claude-3.5-sonnet',
]

const DEBOUNCE_MS = 250

/**
 * Multi-model LLM cost comparison page.
 * Fetches the model catalog from GET /api/models and computes each selected
 * model's cost through POST /api/calculator/estimate — zero duplicated
 * pricing or cost calculation logic on the frontend.
 */
function ModelComparison() {
  const [models, setModels] = useState([])
  const [isLoadingModels, setIsLoadingModels] = useState(true)
  const [modelsError, setModelsError] = useState('')

  const [workload, setWorkload] = useState(INITIAL_WORKLOAD)
  const [selectedIds, setSelectedIds] = useState([])

  const [results, setResults] = useState([])
  const [workloadErrors, setWorkloadErrors] = useState({})
  const [compareError, setCompareError] = useState('')
  const [isComparing, setIsComparing] = useState(false)

  const modelsAbortRef = useRef(null)
  const compareAbortRef = useRef(null)
  const debounceTimerRef = useRef(null)

  const executeLoadModels = useCallback(async ({ resetLoading = false } = {}) => {
    if (modelsAbortRef.current) {
      modelsAbortRef.current.abort()
    }

    const controller = new AbortController()
    modelsAbortRef.current = controller

    if (resetLoading) {
      setIsLoadingModels(true)
      setModelsError('')
      setCompareError('')
    }

    try {
      const data = await fetchModels({ signal: controller.signal })
      setModels(data.models)

      const availableIds = new Set(data.models.map((model) => model.id))
      const preferred = PREFERRED_INITIAL_IDS.filter((id) =>
        availableIds.has(id),
      )

      setSelectedIds(
        preferred.length >= 2
          ? preferred
          : data.models.slice(0, Math.min(3, data.models.length)).map((m) => m.id),
      )
    } catch (error) {
      if (isRequestCanceled(error)) {
        return
      }

      setModels([])
      setSelectedIds([])
      setResults([])
      setModelsError(getApiErrorMessage(error))
    } finally {
      if (modelsAbortRef.current === controller) {
        modelsAbortRef.current = null
        setIsLoadingModels(false)
      }
    }
  }, [])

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
    }
  }, [executeLoadModels])

  const fetchComparison = useCallback(async (activeIds, activeWorkload) => {
    if (compareAbortRef.current) {
      compareAbortRef.current.abort()
    }

    const controller = new AbortController()
    compareAbortRef.current = controller

    setIsComparing(true)
    setCompareError('')

    const requestsPayload = {
      requests: toApiNumericValue(activeWorkload.monthlyRequests),
      inputTokens: toApiNumericValue(activeWorkload.inputTokensPerRequest),
      outputTokens: toApiNumericValue(activeWorkload.outputTokensPerRequest),
    }

    try {
      const estimates = await Promise.all(
        activeIds.map((modelId) =>
          estimateWorkloadCost(
            { modelId, ...requestsPayload },
            { signal: controller.signal },
          ),
        ),
      )

      const sortedEstimates = [...estimates].sort(
        (a, b) => a.totalCost - b.totalCost,
      )

      setWorkloadErrors({})
      setResults(sortedEstimates)
    } catch (error) {
      if (isRequestCanceled(error)) {
        return
      }

      const fieldErrors = getApiFieldErrors(error)

      if (Object.keys(fieldErrors).length > 0) {
        setWorkloadErrors(fieldErrors)
        setCompareError('')
      } else {
        setWorkloadErrors({})
        setCompareError(getApiErrorMessage(error))
      }

      setResults([])
    } finally {
      if (compareAbortRef.current === controller) {
        compareAbortRef.current = null
        setIsComparing(false)
      }
    }
  }, [])

  // Recalculate via backend whenever selection or workload changes (debounced).
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    if (isLoadingModels || modelsError || selectedIds.length < 2) {
      if (compareAbortRef.current) {
        compareAbortRef.current.abort()
      }
      return undefined
    }

    debounceTimerRef.current = setTimeout(() => {
      fetchComparison(selectedIds, workload)
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(debounceTimerRef.current)
      if (compareAbortRef.current) {
        compareAbortRef.current.abort()
      }
    }
  }, [fetchComparison, isLoadingModels, modelsError, selectedIds, workload])

  function clearComparisonIfTooFew(nextIds) {
    if (nextIds.length < 2) {
      setResults([])
      setCompareError('')
      setWorkloadErrors({})
      setIsComparing(false)
    }
  }

  function handleToggleModel(modelId) {
    const nextIds = selectedIds.includes(modelId)
      ? selectedIds.filter((id) => id !== modelId)
      : [...selectedIds, modelId]
    setSelectedIds(nextIds)
    clearComparisonIfTooFew(nextIds)
  }

  function handleSelectAll() {
    setSelectedIds(models.map((model) => model.id))
  }

  function handleClearAll() {
    setSelectedIds([])
    clearComparisonIfTooFew([])
  }

  function handleWorkloadChange(event) {
    const { name, value } = event.target
    setWorkload((prevWorkload) => ({
      ...prevWorkload,
      [name]: value,
    }))
    setCompareError('')
  }

  function handleResetWorkload() {
    setWorkload(INITIAL_WORKLOAD)
    setWorkloadErrors({})
    setCompareError('')
  }

  const comparison = useMemo(() => {
    if (results.length === 0) {
      return {
        lowestCost: 0,
        highestCost: 0,
        savings: 0,
        cheapestModels: [],
        hasDistinctCheapest: false,
        isTie: false,
      }
    }

    const lowestCost = results[0].totalCost
    const highestCost = results[results.length - 1].totalCost
    const cheapestModels = results.filter(
      (entry) => entry.totalCost === lowestCost,
    )

    // Avoid arbitrarily crowning a winner when every selected model costs $0.00.
    const hasDistinctCheapest =
      lowestCost > 0 || cheapestModels.length < results.length

    return {
      lowestCost,
      highestCost,
      savings: highestCost - lowestCost,
      cheapestModels,
      hasDistinctCheapest,
      isTie: cheapestModels.length > 1,
    }
  }, [results])

  const hasEnoughModels = selectedIds.length >= 2
  const hasWorkloadErrors = Object.keys(workloadErrors).length > 0
  const hasEmptyModels = !isLoadingModels && !modelsError && models.length === 0
  const showResults =
    !isLoadingModels &&
    !modelsError &&
    hasEnoughModels &&
    !hasWorkloadErrors &&
    !compareError &&
    results.length > 0
  const isZeroCostComparison =
    showResults && comparison.lowestCost === 0 && comparison.highestCost === 0

  return (
    <div className="space-y-6">
      {/* Clear illustrative pricing notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p className="leading-relaxed">
          <span className="font-semibold">Illustrative pricing:</span> Rates and
          comparisons are fetched from the TokenPilot Express API using static
          demonstration values (USD per 1M tokens) — not live provider API
          pricing.
        </p>
      </div>

      {/* Page heading */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Compare AI Models
          </h2>
          <p className="text-sm text-slate-500">
            Evaluate input, output, and total monthly costs across multiple LLM
            options using one shared workload.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400">
          Powered by Express API
        </span>
      </div>

      {/* Loading models state */}
      {isLoadingModels && (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Loading AI models...
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Fetching pricing catalog from the TokenPilot backend API.
          </p>
        </section>
      )}

      {/* Models fetch error banner */}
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
        <section className="rounded-xl border border-amber-200 bg-amber-50/80 p-8 text-center shadow-xs">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-amber-950">
            No AI models available
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-amber-800">
            The backend returned an empty model catalog. Add model pricing on
            the server and refresh to compare models.
          </p>
          <div className="mt-4">
            <Button variant="secondary" size="sm" onClick={loadModels}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        </section>
      )}

      {/* Model selection and workload controls once catalog loads */}
      {!isLoadingModels && !modelsError && models.length > 0 && (
        <>
          <ModelCheckboxList
            models={models}
            selectedIds={selectedIds}
            onToggleModel={handleToggleModel}
            onSelectAll={handleSelectAll}
            onClearAll={handleClearAll}
          />

          <WorkloadControls
            values={workload}
            errors={workloadErrors}
            onFieldChange={handleWorkloadChange}
            onReset={handleResetWorkload}
          />

          {/* Empty state: fewer than 2 models selected */}
          {!hasEnoughModels && (
            <section className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <GitCompareArrows className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {selectedIds.length === 0
                  ? 'No models selected'
                  : 'Select at least one more model'}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
                {selectedIds.length === 0
                  ? 'Choose at least 2 AI models above to compare their pricing and estimated monthly costs side by side.'
                  : 'You have 1 model selected. Check at least 1 additional model to unlock side-by-side comparison and cheapest-option highlighting.'}
              </p>
              <div className="mt-5">
                <Button variant="primary" size="sm" onClick={handleSelectAll}>
                  Select All Models
                </Button>
              </div>
            </section>
          )}

          {/* Validation error state from backend HTTP 400 */}
          {hasEnoughModels && hasWorkloadErrors && (
            <section className="rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center shadow-xs">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-rose-900">
                Fix workload input errors to view comparison
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-rose-700">
                Enter valid whole numbers (0 or greater) for monthly requests,
                input tokens, and output tokens above.
              </p>
            </section>
          )}

          {/* Network / backend error banner during comparison */}
          {hasEnoughModels && compareError && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3.5 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-semibold">Comparison calculation failed</p>
                  <p className="mt-0.5 text-xs text-rose-700">{compareError}</p>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fetchComparison(selectedIds, workload)}
                disabled={isComparing}
                className="w-fit shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </Button>
            </div>
          )}

          {/* Subtle loading state while comparison requests are running */}
          {hasEnoughModels && isComparing && (
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-2.5 text-xs font-medium text-blue-800">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
              Calculating estimates via TokenPilot backend API...
            </div>
          )}

          {/* Valid comparison output */}
          {showResults && (
            <div className="space-y-6">
              {comparison.hasDistinctCheapest ? (
                <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-emerald-950">
                        {comparison.isTie
                          ? `Lowest cost (tied): ${comparison.cheapestModels.map((entry) => entry.model.name).join(', ')}`
                          : `Cheapest selected model: ${comparison.cheapestModels[0].model.name}`}
                      </p>
                      <p className="mt-0.5 text-xs text-emerald-800">
                        Estimated monthly total of{' '}
                        <span className="font-semibold tabular-nums">
                          {formatCurrency(comparison.lowestCost)}
                        </span>
                        {comparison.savings > 0 && (
                          <>
                            {' '}
                            — saves up to{' '}
                            <span className="font-semibold tabular-nums">
                              {formatCurrency(comparison.savings)}/mo
                            </span>{' '}
                            compared to the highest selected option.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                isZeroCostComparison && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-xs">
                    <Info className="h-4 w-4 shrink-0 text-slate-400" />
                    <p>
                      All selected models estimate{' '}
                      <span className="font-semibold text-slate-900">
                        $0.00
                      </span>{' '}
                      for zero requests or zero tokens. No single model is
                      highlighted as cheapest.
                    </p>
                  </div>
                )
              )}

              <ComparisonCards
                results={results}
                lowestCost={comparison.lowestCost}
                hasDistinctCheapest={comparison.hasDistinctCheapest}
                isTie={comparison.isTie}
              />

              <ComparisonChart results={results} />

              <ComparisonTable
                results={results}
                lowestCost={comparison.lowestCost}
                hasDistinctCheapest={comparison.hasDistinctCheapest}
                isTie={comparison.isTie}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default ModelComparison
