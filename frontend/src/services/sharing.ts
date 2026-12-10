import axios from 'axios'
import { api } from '@/services/api'
import { writeGuestData } from '@/services/guest'

export type LeaderboardEntry = { rank: number; display_name: string; elapsed_seconds: number }
export type GreetingText = { sender: string; recipient: string; message: string }
export type GreetingCard = GreetingText & { id: string }

export async function getLeaderboard(signal: AbortSignal): Promise<LeaderboardEntry[]> {
  const { data } = await api.get<{ data: LeaderboardEntry[] }>('/leaderboard', { signal })
  return data.data
}

export async function getGreeting(id: string, signal: AbortSignal): Promise<GreetingCard | null> {
  try {
    const { data } = await api.get<{ data: GreetingCard }>(`/greetings/${encodeURIComponent(id)}`, { signal })
    return data.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

export function publishResult(displayName: string, signal: AbortSignal) {
  return writeGuestData<{ display_name: string }>('put', '/guest/leaderboard', { display_name: displayName }, signal)
}

export function createGreeting(text: GreetingText, signal: AbortSignal) {
  return writeGuestData<GreetingCard>('post', '/guest/greetings', text, signal)
}
