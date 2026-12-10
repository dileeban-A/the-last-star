import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminAnalyticsReport } from '@/components/ui/AdminAnalyticsReport'
import { getAdminAnalytics, type AdminAnalytics, type AnalyticsDays } from '@/services/analytics'

export function AdminDashboard({ adminName, signingOut, sessionError, onSignOut, onSessionExpired }: {
  adminName: string
  signingOut: boolean
  sessionError: string
  onSignOut: () => void
  onSessionExpired: () => void
}) {
  const [days, setDays] = useState<AnalyticsDays>(7)
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void getAdminAnalytics(days, controller.signal).then((result) => {
      if (controller.signal.aborted) return
      if (result === null) onSessionExpired()
      else setAnalytics(result)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [days, attempt, onSessionExpired])

  function refresh() {
    setAnalytics(null)
    setFailed(false)
    setAttempt((previous) => previous + 1)
  }

  return (
    <main className="analytics-shell">
      <header className="analytics-header">
        <div>
          <Link className="sharing-link" to="/">The Last Star</Link>
          <h1>Game analytics</h1>
        </div>
        <div className="analytics-account">
          <span>{adminName}</span>
          <button className="retry-button" type="button" disabled={signingOut} onClick={onSignOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </header>
      {sessionError && <p role="alert" className="landing-error">{sessionError}</p>}
      <div className="analytics-toolbar">
        <label>Reporting period
          <select value={days} onChange={(event) => {
            setAnalytics(null)
            setFailed(false)
            setDays(Number(event.target.value) as AnalyticsDays)
          }}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </label>
        <button className="retry-button" type="button" onClick={refresh} disabled={!analytics && !failed}>Refresh analytics</button>
      </div>
      {failed ? (
        <section className="analytics-panel">
          <p role="alert">Could not load game analytics.</p>
          <button className="retry-button" type="button" onClick={refresh}>Try again</button>
        </section>
      ) : analytics ? <AdminAnalyticsReport analytics={analytics} /> : (
        <p className="analytics-panel" role="status">Loading game analytics…</p>
      )}
    </main>
  )
}
