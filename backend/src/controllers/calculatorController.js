import prisma from '../config/prisma.js'
import {
  HttpError,
  calculateEstimatedCost,
  serializeModel,
  validateEstimatePayload,
} from '../services/costCalculator.js'

const PREFERRED_DEFAULT_MODEL_ID = 'gpt-4.1-mini'

/**
 * GET /api/models
 * Fetch all active AI models from MySQL via Prisma.
 */
export async function getModels(_req, res, next) {
  try {
    const records = await prisma.aIModel.findMany({
      where: { isActive: true },
      orderBy: [{ inputPrice: 'asc' }, { name: 'asc' }],
    })

    const models = records.map(serializeModel)
    const defaultModel =
      models.find((model) => model.id === PREFERRED_DEFAULT_MODEL_ID) || models[0]

    return res.status(200).json({
      success: true,
      count: models.length,
      currency: 'USD',
      unit: 'per 1,000,000 tokens',
      isIllustrative: true,
      defaultModelId: defaultModel ? defaultModel.id : null,
      data: models,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * POST /api/calculator/estimate
 * Validate workload inputs, look up the active model in MySQL, and return
 * estimated LLM usage costs computed from database pricing.
 */
export async function estimateCost(req, res, next) {
  try {
    const { modelId, requests, inputTokens, outputTokens } =
      validateEstimatePayload(req.body)

    const model = await prisma.aIModel.findUnique({
      where: { id: modelId },
    })

    if (!model) {
      throw new HttpError(404, `Unknown modelId: "${modelId}".`, {
        modelId: `No pricing entry found for "${modelId}".`,
      })
    }

    if (!model.isActive) {
      throw new HttpError(
        400,
        `Model "${modelId}" is currently inactive and cannot be used for estimates.`,
        {
          modelId: `Model "${modelId}" is inactive.`,
        },
      )
    }

    const estimate = calculateEstimatedCost({
      model,
      requests,
      inputTokens,
      outputTokens,
    })

    return res.status(200).json({
      success: true,
      data: estimate,
    })
  } catch (error) {
    return next(error)
  }
}
