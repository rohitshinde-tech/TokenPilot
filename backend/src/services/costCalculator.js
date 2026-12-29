import { getModelById } from '../data/modelPricing.js'

const TOKENS_PER_MILLION = 1_000_000

// Guardrails aligned with the frontend to prevent unsafe integer overflow.
export const MAX_REQUESTS = 1_000_000_000
export const MAX_TOKENS_PER_REQUEST = 10_000_000

/**
 * Custom error class carrying an HTTP status code and optional field details.
 */
export class HttpError extends Error {
  constructor(statusCode, message, details = null) {
    super(message)
    this.name = 'HttpError'
    this.statusCode = statusCode
    if (details) {
      this.details = details
    }
  }
}

/**
 * Round a floating-point cost/ratio cleanly without hiding tiny non-zero values.
 */
function roundPrecision(value, decimals = 8) {
  return Number(value.toFixed(decimals))
}

/**
 * Validate a single non-negative whole-number numeric field.
 * Zero is permitted.
 */
function validateNonNegativeInteger(value, fieldName, maxValue) {
  if (value === undefined || value === null || value === '') {
    return `${fieldName} is required.`
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return `${fieldName} must be a valid finite number.`
  }

  if (value < 0) {
    return `${fieldName} cannot be negative.`
  }

  if (!Number.isInteger(value)) {
    return `${fieldName} must be a whole number.`
  }

  if (value > maxValue) {
    return `${fieldName} cannot exceed ${maxValue.toLocaleString('en-US')}.`
  }

  return null
}

/**
 * Validate the request payload for POST /api/calculator/estimate.
 * Throws HttpError (400 or 404) when validation fails.
 */
export function validateEstimatePayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, 'Request body must be a valid JSON object.')
  }

  const { modelId, requests, inputTokens, outputTokens } = payload
  const errors = {}

  if (modelId === undefined || modelId === null || String(modelId).trim() === '') {
    errors.modelId = 'modelId is required.'
  } else if (typeof modelId !== 'string') {
    errors.modelId = 'modelId must be a string.'
  }

  const requestsError = validateNonNegativeInteger(
    requests,
    'requests',
    MAX_REQUESTS,
  )
  if (requestsError) {
    errors.requests = requestsError
  }

  const inputTokensError = validateNonNegativeInteger(
    inputTokens,
    'inputTokens',
    MAX_TOKENS_PER_REQUEST,
  )
  if (inputTokensError) {
    errors.inputTokens = inputTokensError
  }

  const outputTokensError = validateNonNegativeInteger(
    outputTokens,
    'outputTokens',
    MAX_TOKENS_PER_REQUEST,
  )
  if (outputTokensError) {
    errors.outputTokens = outputTokensError
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Validation failed.', errors)
  }

  const normalizedModelId = modelId.trim()
  const model = getModelById(normalizedModelId)

  if (!model) {
    throw new HttpError(404, `Unknown modelId: "${normalizedModelId}".`, {
      modelId: `No pricing entry found for "${normalizedModelId}".`,
    })
  }

  const totalInputTokens = requests * inputTokens
  const totalOutputTokens = requests * outputTokens

  if (!Number.isSafeInteger(totalInputTokens) || !Number.isSafeInteger(totalOutputTokens)) {
    throw new HttpError(
      400,
      'Combined token total is too large to calculate accurately.',
    )
  }

  return {
    model,
    requests,
    inputTokens,
    outputTokens,
  }
}

/**
 * Pure LLM workload cost calculation service.
 *
 * Formulas:
 * - totalInputTokens  = requests * inputTokens
 * - totalOutputTokens = requests * outputTokens
 * - totalTokens       = totalInputTokens + totalOutputTokens
 * - inputCost         = (requests * inputTokens / 1,000,000) * inputPricePerMillion
 * - outputCost        = (requests * outputTokens / 1,000,000) * outputPricePerMillion
 * - totalCost         = inputCost + outputCost
 */
export function calculateEstimatedCost({
  model,
  requests,
  inputTokens,
  outputTokens,
}) {
  const totalInputTokens = requests * inputTokens
  const totalOutputTokens = requests * outputTokens
  const totalTokens = totalInputTokens + totalOutputTokens

  const inputCost =
    (requests * inputTokens / TOKENS_PER_MILLION) * model.inputPricePerMillion
  const outputCost =
    (requests * outputTokens / TOKENS_PER_MILLION) * model.outputPricePerMillion
  const totalCost = inputCost + outputCost

  const inputCostShare = totalCost > 0 ? (inputCost / totalCost) * 100 : 0
  const outputCostShare = totalCost > 0 ? (outputCost / totalCost) * 100 : 0
  const costPerRequest = requests > 0 ? totalCost / requests : 0

  return {
    model,
    requests,
    inputTokens,
    outputTokens,
    totalInputTokens,
    totalOutputTokens,
    totalTokens,
    inputCost: roundPrecision(inputCost),
    outputCost: roundPrecision(outputCost),
    totalCost: roundPrecision(totalCost),
    inputCostShare: roundPrecision(inputCostShare, 2),
    outputCostShare: roundPrecision(outputCostShare, 2),
    costPerRequest: roundPrecision(costPerRequest),
    currency: 'USD',
    isIllustrative: true,
  }
}
