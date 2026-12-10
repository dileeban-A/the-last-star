import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLeaderboard, type LeaderboardEntry } from '@/services/sharing'

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const tail = `${minutes.toString().padStart(hours ? 2 : 1, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
  return hours ? `${hours}:${tail}` : tail
}

export function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void getLeaderboard(controller.signal).then((result) => {
      if (!controller.signal.aborted) setEntries(result)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [attempt])

  return (
    <main className="landing sharing-page">
      <div className="landing-art" aria-hidden="true" />
      <section className="sharing-card leaderboard-card">
        <Link className="sharing-link" to="/">Return to The Last Star</Link>
        <h1>Village leaderboard</h1>
        <p>Fastest published times from guest entry to star restoration.</p>
        {failed ? <>
          <p role="alert">Could not load the leaderboard.</p>
          <button className="retry-button" type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Try again</button>
        </> : entries === null ? <p role="status">Loading results…</p> : entries.length === 0 ? (
          <p>No results have been published yet.</p>
        ) : (
          <table className="leaderboard-table">
            <caption className="sr-only">Published star restoration times</caption>
            <thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Time</th></tr></thead>
            <tbody>{entries.map((entry) => (
              <tr key={entry.rank}><td>{entry.rank}</td><td>{entry.display_name}</td><td>{formatTime(entry.elapsed_seconds)}</td></tr>
            ))}</tbody>
          </table>
        )}
      </section>
    </main>
  )
}
