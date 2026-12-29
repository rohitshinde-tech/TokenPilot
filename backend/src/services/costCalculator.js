import { Prisma } from '@prisma/client'

const TOKENS_PER_MILLION = new Prisma.Decimal(1_000_000)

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
 * Convert a Prisma Decimal (or numeric value) to a safe finite JS number.
 */
function toSafeDecimal(value, fieldName) {
  try {
    const decimal = new Prisma.Decimal(value)

    if (!decimal.isFinite() || decimal.isNegative()) {
      throw new HttpError(500, `Invalid stored pricing value for ${fieldName}.`)
    }

    return decimal
  } catch (error) {
    if (error instanceof HttpError) {
      throw error
    }
    throw new HttpError(500, `Invalid stored pricing value for ${fieldName}.`)
  }
}

/**
 * Serialize a database AIModel record for API responses.
 * Includes inputPrice/outputPrice alongside inputPricePerMillion/outputPricePerMillion
 * so the existing React frontend continues working without changes.
 */
export function serializeModel(record) {
  const inputPriceDec = toSafeDecimal(record.inputPrice, 'inputPrice')
  const outputPriceDec = toSafeDecimal(record.outputPrice, 'outputPrice')

  const inputPrice = Number(inputPriceDec.toString())
  const outputPrice = Number(outputPriceDec.toString())

  if (!Number.isFinite(inputPrice) || !Number.isFinite(outputPrice)) {
    throw new HttpError(500, 'Stored model pricing could not be converted safely.')
  }

  return {
    id: record.id,
    name: record.name,
    provider: record.provider,
    tier: record.tier,
    description: record.description,
    inputPricePerMillion: inputPrice,
    outputPricePerMillion: outputPrice,
    inputPrice,
    outputPrice,
    isActive: record.isActive,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

/**
 * Convert a Prisma.Decimal calculation result cleanly without losing small non-zero costs.
 */
function roundDecimal(decimalValue, decimals = 8) {
  const rounded = Number(decimalValue.toDecimalPlaces(decimals).toString())

  if (!Number.isFinite(rounded)) {
    throw new HttpError(500, 'Cost calculation produced an invalid number.')
  }

  return rounded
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
 * Database lookup for existence and active status happens in the controller.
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

  const totalInputTokens = requests * inputTokens
  const totalOutputTokens = requests * outputTokens

  if (!Number.isSafeInteger(totalInputTokens) || !Number.isSafeInteger(totalOutputTokens)) {
    throw new HttpError(
      400,
      'Combined token total is too large to calculate accurately.',
    )
  }

  return {
    modelId: modelId.trim(),
    requests,
    inputTokens,
    outputTokens,
  }
}

/**
 * Pure LLM workload cost calculation service using exact Decimal arithmetic.
 *
 * Formulas:
 * - totalInputTokens  = requests * inputTokens
 * - totalOutputTokens = requests * outputTokens
 * - totalTokens       = totalInputTokens + totalOutputTokens
 * - inputCost         = (requests * inputTokens / 1,000,000) * inputPrice
 * - outputCost        = (requests * outputTokens / 1,000,000) * outputPrice
 * - totalCost         = inputCost + outputCost
 */
export function calculateEstimatedCost({
  model,
  requests,
  inputTokens,
  outputTokens,
}) {
  const inputPriceDec = toSafeDecimal(model.inputPrice, 'inputPrice')
  const outputPriceDec = toSafeDecimal(model.outputPrice, 'outputPrice')

  const totalInputTokens = requests * inputTokens
  const totalOutputTokens = requests * outputTokens
  const totalTokens = totalInputTokens + totalOutputTokens

  const requestsDec = new Prisma.Decimal(requests)
  const inputCostDec = requestsDec
    .mul(inputTokens)
    .div(TOKENS_PER_MILLION)
    .mul(inputPriceDec)
  const outputCostDec = requestsDec
    .mul(outputTokens)
    .div(TOKENS_PER_MILLION)
    .mul(outputPriceDec)
  const totalCostDec = inputCostDec.add(outputCostDec)

  const inputCostShareDec = totalCostDec.gt(0)
    ? inputCostDec.div(totalCostDec).mul(100)
    : new Prisma.Decimal(0)
  const outputCostShareDec = totalCostDec.gt(0)
    ? outputCostDec.div(totalCostDec).mul(100)
    : new Prisma.Decimal(0)
  const costPerRequestDec =
    requests > 0 ? totalCostDec.div(requests) : new Prisma.Decimal(0)

  return {
    model: serializeModel(model),
    requests,
    inputTokens,
    outputTokens,
    totalInputTokens,
    totalOutputTokens,
    totalTokens,
    inputCost: roundDecimal(inputCostDec),
    outputCost: roundDecimal(outputCostDec),
    totalCost: roundDecimal(totalCostDec),
    inputCostShare: roundDecimal(inputCostShareDec, 2),
    outputCostShare: roundDecimal(outputCostShareDec, 2),
    costPerRequest: roundDecimal(costPerRequestDec),
    currency: 'USD',
    isIllustrative: true,
  }
}
