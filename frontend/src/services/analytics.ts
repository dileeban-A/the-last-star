import axios from 'axios'
import { api } from '@/services/api'

export type AnalyticsDays = 7 | 30 | 90
export type DailyActivity = { date: string; guest_sessions: number; restorations: number }
export type AdminAnalytics = {
  period: { days: AnalyticsDays; start_date: string; end_date: string; timezone: string }
  totals: {
    guest_sessions: number
    restorations: number
    mission_completions: number
    fragments_collected: number
    leaderboard_publications: number
    greetings_created: number
  }
  cohort: {
    guest_sessions: number
    completed_a_mission: number
    collected_all_fragments: number
    restored_star: number
  }
  daily: DailyActivity[]
  missions: { slug: string; title: string; completions: number; fragments_collected: number }[]
}

export async function getAdminAnalytics(days: AnalyticsDays, signal: AbortSignal): Promise<AdminAnalytics | null> {
  try {
    const { data } = await api.get<{ data: AdminAnalytics }>('/admin/analytics', { params: { days }, signal })
    return data.data
  } catch (error) {
    if (axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) return null
    throw error
  }
}
