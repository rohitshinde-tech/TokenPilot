import { DEFAULT_MODEL_ID, MODEL_PRICING } from '../data/modelPricing.js'
import {
  calculateEstimatedCost,
  validateEstimatePayload,
} from '../services/costCalculator.js'

/**
 * GET /api/models
 * Return the illustrative model pricing catalog.
 */
export function getModels(_req, res) {
  return res.status(200).json({
    success: true,
    count: MODEL_PRICING.length,
    currency: 'USD',
    unit: 'per 1,000,000 tokens',
    isIllustrative: true,
    defaultModelId: DEFAULT_MODEL_ID,
    data: MODEL_PRICING,
  })
}

/**
 * POST /api/calculator/estimate
 * Validate workload inputs and return estimated LLM usage costs.
 */
export function estimateCost(req, res, next) {
  try {
    const validatedInput = validateEstimatePayload(req.body)
    const estimate = calculateEstimatedCost(validatedInput)

    return res.status(200).json({
      success: true,
      data: estimate,
    })
  } catch (error) {
    return next(error)
  }
}
