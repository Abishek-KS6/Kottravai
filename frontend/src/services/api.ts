import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8000'

/**
 * Temporary development-phase token storage key.
 * Uses sessionStorage (cleared when the browser tab closes) rather than
 * localStorage. This is NOT production-grade XSS-proof storage; production
 * deployments should migrate to httpOnly, Secure, SameSite cookies.
 */
export const TOKEN_STORAGE_KEY = 'rural_erp_access_token'
export const UNAUTHORIZED_EVENT = 'rural-erp:unauthorized'

export function getStoredToken(): string | null {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string): void {
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearStoredToken(): void {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
}

export interface DatabaseHealth {
  status: 'connected' | 'disconnected' | 'unconfigured' | string
  provider?: string
  ssl_mode?: string
  detail: string
}

export interface HealthResponse {
  status: string
  service: string
  version: string
  environment: string
  timestamp: string
  database: DatabaseHealth
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? ''
      if (!requestUrl.includes('/api/auth/login')) {
        clearStoredToken()
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
      }
    }
    return Promise.reject(error)
  },
)

export async function fetchHealthStatus(): Promise<HealthResponse> {
  const response = await apiClient.get<HealthResponse>('/api/health')
  return response.data
}
