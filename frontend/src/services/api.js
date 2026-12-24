import axios from 'axios'

/**
 * Shared Axios instance prepared for the future Express backend.
 * No API requests are executed during Phase 2 (frontend foundation).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api
