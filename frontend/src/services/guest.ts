import axios from 'axios'
import { api, initializeCsrf } from '@/services/api'

type GuestSession = { started_at: string }
type GuestSessionResponse = { data: GuestSession }

export async function enterAsGuest(): Promise<void> {
  await initializeCsrf()
  await api.post<GuestSessionResponse>('/guest/session')
}

export function restartGuestSession(signal: AbortSignal): Promise<GuestSession> {
  return writeGuestData('post', '/guest/session/restart', undefined, signal)
}

export function guestEntryMessage(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.status === 429) {
    return 'Too many attempts. Please try again in a minute.'
  }

  return 'Could not open your guest session. Please try again.'
}

export async function writeGuestData<T>(method: 'put' | 'post', url: string, data: unknown, signal: AbortSignal): Promise<T> {
  const send = () => api.request<{ data: T }>({ method, url, data, signal })

  try {
    return (await send()).data.data
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 419 || signal.aborted) throw error
    await initializeCsrf(signal)
    return (await send()).data.data
  }
}
