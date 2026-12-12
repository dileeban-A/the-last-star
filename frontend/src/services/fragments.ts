import axios from 'axios'
import { api } from '@/services/api'
import { writeGuestData } from '@/services/guest'

export type GuestFragment = {
  slug: string
  title: string
  position: number
  fragment_code: string
  collected_at: string | null
  completed_at: string | null
}

export type GuestProgress = { data: GuestFragment[]; meta: { hunt_seed: string; restored_at: string | null; railway_lap_complete: boolean; leaderboard_name: string | null } }

export async function getGuestProgress(signal: AbortSignal): Promise<GuestProgress | null> {
  try {
    const { data } = await api.get<GuestProgress>('/guest/fragments', { signal })
    if (!Array.isArray(data.data) || !data.meta) throw new Error('Missing guest progress')
    return data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return null
    throw error
  }
}

export function collectGuestFragment(slug: string, signal: AbortSignal): Promise<GuestFragment> {
  return writeGuestData('put', `/guest/fragments/${encodeURIComponent(slug)}`, undefined, signal)
}

export function completeGuestMission(slug: string, moves: number[], signal: AbortSignal): Promise<GuestFragment> {
  return writeGuestData('put', `/guest/missions/${encodeURIComponent(slug)}/completion`, { moves }, signal)
}

export function recordGuestRailwayLap(signal: AbortSignal): Promise<{ railway_lap_complete: boolean }> {
  return writeGuestData('put', '/guest/railway/lap', undefined, signal)
}

export function restoreGuestStar(signal: AbortSignal): Promise<{ restored_at: string }> {
  return writeGuestData('put', '/guest/star/restoration', undefined, signal)
}

export function missionSaveError(error: unknown): string {
  return axios.isAxiosError(error) && error.response?.status === 422
    ? 'That attempt did not solve the mission. Clear it and try again.'
    : 'Could not save your mission. Try submitting again.'
}
