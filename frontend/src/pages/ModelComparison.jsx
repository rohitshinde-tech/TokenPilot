import { useMemo, useState } from 'react'
import { AlertTriangle, Award, GitCompareArrows, Info } from 'lucide-react'
import Button from '../components/common/Button'
import ComparisonCards from '../components/comparison/ComparisonCards'
import ComparisonChart from '../components/comparison/ComparisonChart'
import ComparisonTable from '../components/comparison/ComparisonTable'
import ModelCheckboxList from '../components/comparison/ModelCheckboxList'
import WorkloadControls from '../components/comparison/WorkloadControls'
import { DEFAULT_MODEL_ID, MODEL_PRICING } from '../data/modelPricing'
import {
  calculateWorkloadCost,
  formatCurrency,
  validateCalculatorInputs,
} from '../utils/calculateCost'

const INITIAL_WORKLOAD = {
  monthlyRequests: '100000',
  inputTokensPerRequest: '1000',
  outputTokensPerRequest: '500',
}

const INITIAL_SELECTED_IDS = [
  'gpt-4.1-mini',
  'gpt-4.1',
  'claude-3.5-sonnet',
]

/**
 * Multi-model LLM cost comparison page.
 * Reuses existing MODEL_PRICING, validateCalculatorInputs, and calculateWorkloadCost
 * so calculation and validation logic stay in one single source of truth.
 */
function ModelComparison() {
  const [workload, setWorkload] = useState(INITIAL_WORKLOAD)
  const [selectedIds, setSelectedIds] = useState(INITIAL_SELECTED_IDS)

  function handleToggleModel(modelId) {
    setSelectedIds((prevIds) =>
      prevIds.includes(modelId)
        ? prevIds.filter((id) => id !== modelId)
        : [...prevIds, modelId],
    )
  }

  function handleSelectAll() {
    setSelectedIds(MODEL_PRICING.map((model) => model.id))
  }

  function handleClearAll() {
    setSelectedIds([])
  }

  function handleWorkloadChange(event) {
    const { name, value } = event.target
    setWorkload((prevWorkload) => ({
      ...prevWorkload,
      [name]: value,
    }))
  }

  function handleResetWorkload() {
    setWorkload(INITIAL_WORKLOAD)
  }

  // Reuse existing validator for workload numbers; handle model selection separately.
  const validation = useMemo(() => {
    const rawCheck = validateCalculatorInputs({
      ...workload,
      modelId: selectedIds[0] || DEFAULT_MODEL_ID,
    })

    const workloadErrors = { ...rawCheck.errors }
    delete workloadErrors.modelId

    const isWorkloadValid = Object.keys(workloadErrors).length === 0
    const parsedWorkload = isWorkloadValid
      ? {
          monthlyRequests: Number(
            String(workload.monthlyRequests).trim().replace(/,/g, ''),
          ),
          inputTokensPerRequest: Number(
            String(workload.inputTokensPerRequest).trim().replace(/,/g, ''),
          ),
          outputTokensPerRequest: Number(
            String(workload.outputTokensPerRequest).trim().replace(/,/g, ''),
          ),
        }
      : null

    return { isWorkloadValid, workloadErrors, parsedWorkload }
  }, [workload, selectedIds])

  // Compute comparison results for each selected model via existing calculateWorkloadCost.
  const comparison = useMemo(() => {
    if (!validation.isWorkloadValid || selectedIds.length < 2) {
      return {
        results: [],
        lowestCost: 0,
        highestCost: 0,
        savings: 0,
        cheapestModels: [],
        hasDistinctCheapest: false,
        isTie: false,
      }
    }

    const selectedModels = MODEL_PRICING.filter((model) =>
      selectedIds.includes(model.id),
    )

    const results = selectedModels
      .map((model) =>
        calculateWorkloadCost({
          ...validation.parsedWorkload,
          model,
        }),
      )
      .sort((a, b) => a.totalCost - b.totalCost)

    const lowestCost = results[0].totalCost
    const highestCost = results[results.length - 1].totalCost
    const cheapestModels = results.filter(
      (entry) => entry.totalCost === lowestCost,
    )

    // Avoid arbitrarily crowning a winner when every selected model costs $0.00.
    const hasDistinctCheapest =
      lowestCost > 0 || cheapestModels.length < results.length

    return {
      results,
      lowestCost,
      highestCost,
      savings: highestCost - lowestCost,
      cheapestModels,
      hasDistinctCheapest,
      isTie: cheapestModels.length > 1,
    }
  }, [selectedIds, validation])

  const hasEnoughModels = selectedIds.length >= 2
  const showResults = hasEnoughModels && validation.isWorkloadValid
  const isZeroCostComparison =
    showResults && comparison.lowestCost === 0 && comparison.highestCost === 0

  return (
    <div className="space-y-6">
      {/* Clear illustrative pricing notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p className="leading-relaxed">
          <span className="font-semibold">Illustrative pricing:</span> Rates
          shown below are static demonstration values (USD per 1M tokens) — not
          live provider API pricing. No backend or external API is connected.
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
          Live frontend calculation
        </span>
      </div>

      {/* Model multi-select checkboxes */}
      <ModelCheckboxList
        models={MODEL_PRICING}
        selectedIds={selectedIds}
        onToggleModel={handleToggleModel}
        onSelectAll={handleSelectAll}
        onClearAll={handleClearAll}
      />

      {/* Shared monthly workload inputs */}
      <WorkloadControls
        values={workload}
        errors={validation.workloadErrors}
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

      {/* Validation error state when 2+ models selected but workload invalid */}
      {hasEnoughModels && !validation.isWorkloadValid && (
        <section className="rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center shadow-xs">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-rose-900">
            Fix workload input errors to view comparison
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-rose-700">
            Enter valid whole numbers (0 or greater) for monthly requests, input
            tokens, and output tokens above.
          </p>
        </section>
      )}

      {/* Valid comparison output */}
      {showResults && (
        <div className="space-y-6">
          {/* Cheapest summary or zero-cost neutral banner */}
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
                  <span className="font-semibold text-slate-900">$0.00</span>{' '}
                  for zero requests or zero tokens. No single model is
                  highlighted as cheapest.
                </p>
              </div>
            )
          )}

          <ComparisonCards
            results={comparison.results}
            lowestCost={comparison.lowestCost}
            hasDistinctCheapest={comparison.hasDistinctCheapest}
            isTie={comparison.isTie}
          />

          <ComparisonChart results={comparison.results} />

          <ComparisonTable
            results={comparison.results}
            lowestCost={comparison.lowestCost}
            hasDistinctCheapest={comparison.hasDistinctCheapest}
            isTie={comparison.isTie}
          />
        </div>
      )}
    </div>
  )
}

export default ModelComparison
