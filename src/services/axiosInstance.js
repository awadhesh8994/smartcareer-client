import axios from 'axios'

const DEFAULT_API_URL = import.meta.env.PROD
  ? 'https://smartcareer-api.onrender.com/api'
  : 'http://localhost:5000/api'

export const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '')
export const GOOGLE_AUTH_URL = `${API_URL}/auth/google`

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor: attach JWT token ─────────────────────────
api.interceptors.request.use(
  (config) => {
    try {
      const stored = localStorage.getItem('career-auth')
      if (stored) {
        const { state } = JSON.parse(stored)
        if (state?.token) config.headers.Authorization = `Bearer ${state.token}`
      }
    } catch {}
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor: handle expired / invalid sessions ──────
// 401s from the credential endpoints are normal ("wrong password") and must NOT log the
// user out or reload the page — the form needs to show the server's message instead.
const CREDENTIAL_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password']

export const UNAUTHORIZED_EVENT = 'career:unauthorized'

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isCredentialCall = CREDENTIAL_ENDPOINTS.some((p) => url.includes(p))
    if (error.response?.status === 401 && !isCredentialCall) {
      try { localStorage.removeItem('career-auth') } catch {}
      // App.jsx listens for this, clears the store and routes to /login without a hard reload
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    }
    return Promise.reject(error)
  }
)

export default api
