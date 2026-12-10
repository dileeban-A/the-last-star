import { Activity, Database, Monitor, RotateCw } from 'lucide-react'
import { useHealth } from '@/hooks/useHealth'

const statuses = {
  loading: { api: 'Checking…', database: 'Checking…', message: '' },
  healthy: { api: 'Connected', database: 'Connected', message: '' },
  'database-unavailable': {
    api: 'Reachable',
    database: 'Unavailable',
    message: 'Laravel responded, but it could not connect to SQLite.',
  },
  unreachable: {
    api: 'Unreachable',
    database: 'Unknown',
    message: 'Could not reach the Laravel health endpoint.',
  },
}

export function DevelopmentStatus() {
  const { status, retry } = useHealth()
  const { api, database, message } = statuses[status]
  const loading = status === 'loading'

  return (
    <section className="status-panel" aria-labelledby="status-heading">
      <div className="status-header">
        <h2 id="status-heading">Development status</h2>
        <button className="retry-button" onClick={retry} disabled={loading}>
          <RotateCw size={14} aria-hidden="true" className={loading ? 'spinner' : undefined} />
          Retry connection
        </button>
      </div>
      <div role="status">
        <dl className="status-grid">
          <div><dt><Monitor size={15} aria-hidden="true" />React</dt><dd data-state="ok">Running</dd></div>
          <div><dt><Activity size={15} aria-hidden="true" />Laravel API</dt><dd data-state={api === 'Connected' || api === 'Reachable' ? 'ok' : status}>{api}</dd></div>
          <div><dt><Database size={15} aria-hidden="true" />SQLite</dt><dd data-state={database === 'Connected' ? 'ok' : status}>{database}</dd></div>
        </dl>
        {message && <p className="connection-message">{message}</p>}
      </div>
    </section>
  )
}
