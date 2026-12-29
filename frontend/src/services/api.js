import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_URL

/**
 * Shared Axios instance configured for the TokenPilot Express backend.
 */
const api = axios.create({
  baseURL: apiBaseUrl || 'http://localhost:5000/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'TokenPilot',
  },
})

// Maps backend API validation field names to existing React form input names.
const BACKEND_TO_FORM_FIELD = {
  modelId: 'modelId',
  requests: 'monthlyRequests',
  inputTokens: 'inputTokensPerRequest',
  outputTokens: 'outputTokensPerRequest',
}

/**
 * Convert a raw numeric text input into a value suitable for backend JSON validation.
 * Strips thousands separators (commas); leaves empty or non-numeric strings as-is
 * so the backend can return authoritative HTTP 400 validation messages.
 */
export function toApiNumericValue(rawValue) {
  const trimmed = String(rawValue ?? '').trim()

  if (trimmed === '') {
    return ''
  }

  const normalized = trimmed.replace(/,/g, '')
  const parsed = Number(normalized)

  return Number.isNaN(parsed) ? trimmed : parsed
}

/**
 * Extract field-level validation errors from an Axios error response,
 * mapped to the frontend form field names.
 */
export function getApiFieldErrors(error) {
  const rawErrors = error?.response?.data?.errors

  if (!rawErrors || typeof rawErrors !== 'object') {
    return {}
  }

  const mappedErrors = {}

  for (const [backendField, message] of Object.entries(rawErrors)) {
    const formField = BACKEND_TO_FORM_FIELD[backendField] || backendField
    mappedErrors[formField] = message
  }

  return mappedErrors
}

/**
 * Produce a clear, user-friendly message for any Axios/API failure.
 */
export function getApiErrorMessage(error) {
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out while waiting for the TokenPilot API. Please verify the backend server is running and try again.'
  }

  if (!error?.response) {
    return 'Unable to reach the TokenPilot backend API. Make sure the Express server is running on http://localhost:5000 and check your network connection.'
  }

  const { status, data } = error.response

  if (data?.message) {
    return data.message
  }

  if (status === 400) {
    return 'Please check your input values and try again.'
  }

  if (status === 404) {
    return 'The requested API resource or AI model could not be found.'
  }

  if (status >= 500) {
    return 'The backend server encountered an unexpected error. Please try again shortly.'
  }

  return `Request failed with status ${status}.`
}

/**
 * Check whether an error came from cancelling an in-flight Axios request.
 */
export function isRequestCanceled(error) {
  return axios.isCancel(error) || error?.code === 'ERR_CANCELED'
}

/**
 * Normalize backend estimate response while preserving all original API fields
 * and aliasing the three workload field names used by existing display components.
 */
function normalizeEstimate(data) {
  return {
    ...data,
    monthlyRequests: data.requests,
    inputTokensPerRequest: data.inputTokens,
    outputTokensPerRequest: data.outputTokens,
  }
}

/**
 * GET /api/models
 * Load available AI models and illustrative pricing from the backend.
 */
export async function fetchModels({ signal } = {}) {
  const response = await api.get('/models', { signal })
  const payload = response.data

  if (!payload?.success || !Array.isArray(payload.data)) {
    throw new Error('Unexpected response format from /api/models.')
  }

  return {
    models: payload.data,
    defaultModelId: payload.defaultModelId || payload.data[0]?.id || '',
    currency: payload.currency || 'USD',
    unit: payload.unit || 'per 1,000,000 tokens',
    isIllustrative: Boolean(payload.isIllustrative),
  }
}

/**
 * POST /api/calculator/estimate
 * Calculate workload cost on the backend Express API.
 */
export async function estimateWorkloadCost(
  { modelId, requests, inputTokens, outputTokens },
  { signal } = {},
) {
  const response = await api.post(
    '/calculator/estimate',
    {
      modelId,
      requests,
      inputTokens,
      outputTokens,
    },
    { signal },
  )

  const payload = response.data

  if (!payload?.success || !payload.data) {
    throw new Error('Unexpected response format from /api/calculator/estimate.')
  }

  return normalizeEstimate(payload.data)
}

export default api
