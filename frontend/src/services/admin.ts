import axios from 'axios'
import { api, initializeCsrf } from '@/services/api'

type Admin = {
  name: string
  email: string
}

type AdminResponse = { data: Admin }

export async function getAdminSession(signal?: AbortSignal): Promise<Admin | null> {
  try {
    const { data } = await api.get<AdminResponse>('/admin/session', { signal })
    return data.data
  } catch (error) {
    if (axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) return null
    throw error
  }
}

export async function signIn(email: string, password: string): Promise<Admin> {
  await initializeCsrf()
  const { data } = await api.post<AdminResponse>('/admin/session', { email, password })
  return data.data
}

export async function signOut(): Promise<void> {
  await initializeCsrf()
  try {
    await api.delete('/admin/session')
  } catch (error) {
    if (!axios.isAxiosError(error) || ![401, 403].includes(error.response?.status ?? 0)) throw error
  }
}

export function adminSignInMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    switch (error.response?.status) {
      case 401: return 'The email or password is incorrect.'
      case 419: return 'The sign-in request expired. Please try again.'
      case 422: return 'Enter a valid email address and password.'
      case 429: return 'Too many sign-in attempts. Try again in a minute.'
    }
  }

  return 'Could not sign in. Please try again.'
}
