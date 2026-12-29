/**
 * Illustrative LLM pricing catalog (USD per 1,000,000 tokens).
 *
 * IMPORTANT: These rates are static demonstration values mirrored from the
 * TokenPilot frontend for cost-estimation development only — they are NOT
 * live provider API rates.
 */

export const MODEL_PRICING = [
  {
    id: 'gpt-4.1-mini',
    name: 'GPT-4.1 mini',
    provider: 'OpenAI',
    tier: 'Balanced',
    inputPricePerMillion: 0.4,
    outputPricePerMillion: 1.6,
    description: 'Fast general-purpose model for high-volume workloads.',
  },
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'OpenAI',
    tier: 'Flagship',
    inputPricePerMillion: 2.0,
    outputPricePerMillion: 8.0,
    description: 'Higher-capacity model for complex reasoning and coding.',
  },
  {
    id: 'claude-3.5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    tier: 'Flagship',
    inputPricePerMillion: 3.0,
    outputPricePerMillion: 15.0,
    description: 'Strong analytical and long-context writing performance.',
  },
  {
    id: 'claude-3.5-haiku',
    name: 'Claude 3.5 Haiku',
    provider: 'Anthropic',
    tier: 'Lightweight',
    inputPricePerMillion: 0.8,
    outputPricePerMillion: 4.0,
    description: 'Low-latency option suited for responsive chat workflows.',
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'Google',
    tier: 'Lightweight',
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.4,
    description: 'Low-cost model optimized for speed and classification tasks.',
  },
]

export const DEFAULT_MODEL_ID = 'gpt-4.1-mini'

/**
 * Retrieve a model pricing entry by its ID.
 * Returns undefined if no matching model exists.
 */
export function getModelById(modelId) {
  return MODEL_PRICING.find((model) => model.id === modelId)
}
