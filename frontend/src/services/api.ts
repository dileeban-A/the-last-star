import axios from 'axios'
import { apiBaseUrl } from '@/config/api'
import type { HealthResponse } from '@/types/api'

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 5000,
  headers: { Accept: 'application/json' },
})

export async function initializeCsrf(signal?: AbortSignal): Promise<void> {
  await api.get('/sanctum/csrf-cookie', { baseURL: '/', signal })
}

export type HealthResult = 'healthy' | 'database-unavailable' | 'unreachable'

export async function checkHealth(signal: AbortSignal): Promise<HealthResult> {
  try {
    const { data } = await api.get<HealthResponse<true>>('/health', { signal })
    if (data?.success === true && data.data?.api_version === 'v1' &&
        data.data.status === 'healthy' && data.data.database === 'connected') {
      return 'healthy'
    }
  } catch (error) {
    if (axios.isAxiosError<HealthResponse<false>>(error)) {
      const { response } = error
      if (response?.status === 503 && response.data?.success === false &&
          response.data.data?.api_version === 'v1' && response.data.data.status === 'unhealthy' &&
          response.data.data.database === 'unavailable') {
        return 'database-unavailable'
      }
    }
  }

  return 'unreachable'
}
