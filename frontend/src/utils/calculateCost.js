import { getModelById } from '../data/modelPricing.js'

const TOKENS_PER_MILLION = 1_000_000

// Guardrails to prevent overflow or unrealistic floating-point estimates.
export const MAX_MONTHLY_REQUESTS = 1_000_000_000
export const MAX_TOKENS_PER_REQUEST = 10_000_000

/**
 * Parse and validate a single non-negative whole-number input string.
 * Distinguishes empty, non-numeric, negative, fractional, and oversized values.
 */
function validateWholeNumberField(rawValue, label, maxValue) {
  const trimmed = String(rawValue ?? '').trim()

  if (trimmed === '') {
    return { error: `${label} is required.` }
  }

  // Allow optional commas (e.g. "100,000") so formatted numbers parse cleanly.
  const normalized = trimmed.replace(/,/g, '')
  const parsed = Number(normalized)

  if (!Number.isFinite(parsed)) {
    return { error: `Enter a valid number for ${label.toLowerCase()}.` }
  }

  if (parsed < 0) {
    return { error: `${label} cannot be negative.` }
  }

  if (!Number.isInteger(parsed)) {
    return { error: `${label} must be a whole number.` }
  }

  if (parsed > maxValue) {
    return {
      error: `${label} cannot exceed ${maxValue.toLocaleString('en-US')}.`,
    }
  }

  return { value: parsed }
}

/**
 * Validate all calculator form fields before computing cost.
 * Zero values are allowed and produce $0.00 where applicable.
 */
export function validateCalculatorInputs(values) {
  const errors = {}

  const requestsCheck = validateWholeNumberField(
    values.monthlyRequests,
    'Monthly requests',
    MAX_MONTHLY_REQUESTS,
  )
  if (requestsCheck.error) {
    errors.monthlyRequests = requestsCheck.error
  }

  const inputCheck = validateWholeNumberField(
    values.inputTokensPerRequest,
    'Input tokens per request',
    MAX_TOKENS_PER_REQUEST,
  )
  if (inputCheck.error) {
    errors.inputTokensPerRequest = inputCheck.error
  }

  const outputCheck = validateWholeNumberField(
    values.outputTokensPerRequest,
    'Output tokens per request',
    MAX_TOKENS_PER_REQUEST,
  )
  if (outputCheck.error) {
    errors.outputTokensPerRequest = outputCheck.error
  }

  const selectedModel = values.modelId ? getModelById(values.modelId) : undefined
  if (!selectedModel) {
    errors.modelId = 'Please select an AI model.'
  }

  // Guard against total token products exceeding JavaScript safe integer precision.
  if (
    !errors.monthlyRequests &&
    !errors.inputTokensPerRequest &&
    !errors.outputTokensPerRequest
  ) {
    const totalInput = requestsCheck.value * inputCheck.value
    const totalOutput = requestsCheck.value * outputCheck.value

    if (!Number.isSafeInteger(totalInput) || !Number.isSafeInteger(totalOutput)) {
      errors.monthlyRequests =
        'Combined token total is too large to calculate accurately. Reduce requests or tokens per request.'
    }
  }

  const isValid = Object.keys(errors).length === 0

  return {
    isValid,
    errors,
    parsed: isValid
      ? {
          monthlyRequests: requestsCheck.value,
          inputTokensPerRequest: inputCheck.value,
          outputTokensPerRequest: outputCheck.value,
          model: selectedModel,
        }
      : null,
  }
}

/**
 * Pure LLM workload cost calculation function (no React dependencies).
 *
 * Formulas:
 * - Total Input Tokens  = Requests × Input Tokens Per Request
 * - Total Output Tokens = Requests × Output Tokens Per Request
 * - Input Cost          = (Total Input Tokens / 1,000,000) × Input Price
 * - Output Cost         = (Total Output Tokens / 1,000,000) × Output Price
 * - Total Cost          = Input Cost + Output Cost
 */
export function calculateWorkloadCost({
  monthlyRequests,
  inputTokensPerRequest,
  outputTokensPerRequest,
  model,
}) {
  const totalInputTokens = monthlyRequests * inputTokensPerRequest
  const totalOutputTokens = monthlyRequests * outputTokensPerRequest
  const totalTokens = totalInputTokens + totalOutputTokens

  const inputCost =
    (totalInputTokens / TOKENS_PER_MILLION) * model.inputPricePerMillion
  const outputCost =
    (totalOutputTokens / TOKENS_PER_MILLION) * model.outputPricePerMillion
  const totalCost = inputCost + outputCost

  const inputCostShare = totalCost > 0 ? (inputCost / totalCost) * 100 : 0
  const outputCostShare = totalCost > 0 ? (outputCost / totalCost) * 100 : 0
  const costPerRequest = monthlyRequests > 0 ? totalCost / monthlyRequests : 0

  return {
    model,
    monthlyRequests,
    inputTokensPerRequest,
    outputTokensPerRequest,
    totalInputTokens,
    totalOutputTokens,
    totalTokens,
    inputCost,
    outputCost,
    totalCost,
    inputCostShare,
    outputCostShare,
    costPerRequest,
  }
}

/**
 * Format a USD amount clearly, preserving precision for very small non-zero costs.
 */
export function formatCurrency(amount) {
  if (!Number.isFinite(amount) || amount === 0) {
    return '$0.00'
  }

  if (amount > 0 && amount < 0.01) {
    return `$${amount.toFixed(6)}`
  }

  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatNumber(value) {
  return Number(value).toLocaleString('en-US')
}

export function formatCompactTokens(tokens) {
  if (tokens >= 1_000_000_000) {
    return `${(tokens / 1_000_000_000).toFixed(2).replace(/\.00$/, '')}B`
  }
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`
  }
  if (tokens >= 1_000) {
    return `${(tokens / 1_000).toFixed(1).replace(/\.0$/, '')}K`
  }
  return formatNumber(tokens)
}
