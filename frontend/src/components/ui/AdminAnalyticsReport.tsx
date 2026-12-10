import { CheckCircle2, Clock3, Diamond, Mail, Trophy, Users } from 'lucide-react'
import type { AdminAnalytics, DailyActivity } from '@/services/analytics'

const metrics = [
  { key: 'guest_sessions', label: 'Guest sessions', Icon: Users },
  { key: 'restorations', label: 'Star restorations', Icon: Clock3 },
  { key: 'mission_completions', label: 'Mission completions', Icon: CheckCircle2 },
  { key: 'fragments_collected', label: 'Fragments collected', Icon: Diamond },
  { key: 'leaderboard_publications', label: 'Leaderboard publications', Icon: Trophy },
  { key: 'greetings_created', label: 'Greetings created', Icon: Mail },
] as const

const dateLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const formatDate = (day: string) => dateLabel.format(new Date(`${day}T00:00:00Z`))

function ActivityChart({ daily }: { daily: DailyActivity[] }) {
  const step = daily.length > 30 ? 7 : daily.length > 7 ? 5 : 1
  const buckets = Array.from({ length: Math.ceil(daily.length / step) }, (_, index) => {
    const entries = daily.slice(index * step, (index + 1) * step)
    return {
      first: entries[0].date,
      last: entries[entries.length - 1].date,
      starts: entries.reduce((count, day) => count + day.guest_sessions, 0),
      restores: entries.reduce((count, day) => count + day.restorations, 0),
    }
  })
  const peak = Math.max(1, ...buckets.flatMap((entry) => [entry.starts, entry.restores]))

  return (
    <section className="analytics-panel" aria-labelledby="activity-heading">
      <div className="analytics-panel-heading">
        <h2 id="activity-heading">Village activity</h2>
        <div className="analytics-legend" aria-hidden="true">
          <span className="chart-key chart-start" /> Guest entries
          <span className="chart-key chart-finish" /> Restorations
        </div>
      </div>
      <div className="analytics-chart" aria-hidden="true">
        {buckets.map(({ first, last, starts, restores }) => (
          <div className="analytics-chart-group" key={first}
            title={`${formatDate(first)}${first === last ? '' : ` to ${formatDate(last)}`} · ${starts} entries, ${restores} restorations`}>
            <div className="analytics-chart-bars">
              <span className="chart-start" style={{ height: `${starts / peak * 100}%` }} />
              <span className="chart-finish" style={{ height: `${restores / peak * 100}%` }} />
            </div>
            <span>{formatDate(first)}</span>
          </div>
        ))}
      </div>
      {daily.length > 0 && <div className="analytics-chart-range" aria-hidden="true">
        <span>{formatDate(daily[0].date)}</span>
        <span>{formatDate(daily[daily.length - 1].date)}</span>
      </div>}
      <details className="analytics-data">
        <summary>View daily counts</summary>
        <div className="analytics-table-scroll">
          <table className="analytics-table">
            <thead><tr><th scope="col">Date</th><th scope="col">Guest entries</th><th scope="col">Restorations</th></tr></thead>
            <tbody>{daily.map((day) => (
              <tr key={day.date}><th scope="row">{formatDate(day.date)}</th><td>{day.guest_sessions}</td><td>{day.restorations}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </details>
    </section>
  )
}

function GuestCohort({ cohort }: { cohort: AdminAnalytics['cohort'] }) {
  const stages = [
    { label: 'Started a guest session', value: cohort.guest_sessions },
    { label: 'Completed a mission', value: cohort.completed_a_mission },
    { label: 'Collected all fragments', value: cohort.collected_all_fragments },
    { label: 'Restored the star', value: cohort.restored_star },
  ]
  const percent = (value: number) => Math.round(value / Math.max(1, cohort.guest_sessions) * 100)

  return (
    <section className="analytics-panel" aria-labelledby="cohort-heading">
      <h2 id="cohort-heading">Guest progress</h2>
      <p>For sessions started in this period.</p>
      {cohort.guest_sessions === 0 && <p>No guest sessions started in this period.</p>}
      <dl className="analytics-cohort">
        {stages.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value.toLocaleString()} <span>· {percent(value)}%</span></dd>
            <div className="analytics-progress-line" aria-hidden="true">
              <span style={{ width: `${percent(value)}%` }} />
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function AdminAnalyticsReport({ analytics }: { analytics: AdminAnalytics }) {
  const { period, totals, cohort, daily, missions } = analytics

  return (
    <>
      <p className="analytics-period">{formatDate(period.start_date)} – {formatDate(period.end_date)} · {period.timezone}</p>
      <dl className="analytics-metrics">
        {metrics.map(({ key, label, Icon }) => (
          <div className="analytics-metric" key={key}>
            <dt><Icon size={17} aria-hidden="true" />{label}</dt>
            <dd>{totals[key].toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <div className="analytics-breakdown">
        <ActivityChart daily={daily} />
        <GuestCohort cohort={cohort} />
      </div>
      <section className="analytics-panel" aria-labelledby="mission-analytics-heading">
        <h2 id="mission-analytics-heading">Mission activity</h2>
        {missions.length === 0 ? <p>The mission catalog is empty.</p> : (
          <div className="analytics-table-scroll">
            <table className="analytics-table">
              <thead><tr><th scope="col">Mission</th><th scope="col">Completions</th><th scope="col">Fragments collected</th></tr></thead>
              <tbody>{missions.map((mission) => (
                <tr key={mission.slug}>
                  <th scope="row">{mission.title}</th>
                  <td>{mission.completions.toLocaleString()}</td>
                  <td>{mission.fragments_collected.toLocaleString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
