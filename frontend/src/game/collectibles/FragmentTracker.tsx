import { Check, Diamond, Lock } from 'lucide-react'
import type { GuestFragment } from '@/services/fragments'

export function FragmentTracker({ fragments, saving, failed, notice, onRetry, onMission }: {
  fragments: GuestFragment[]
  saving: string[]
  failed: string[]
  notice: string
  onRetry: (slug: string) => void
  onMission: (fragment: GuestFragment) => void
}) {
  const collected = fragments.filter((fragment) => fragment.collected_at !== null).length
  const completed = fragments.filter((fragment) => fragment.completed_at !== null).length

  return (
    <section className="fragment-tracker" aria-labelledby="fragment-heading">
      <div className="fragment-heading">
        <h2 id="fragment-heading">Missions and star fragments</h2>
        <span role="status">{completed} / {fragments.length} missions · {collected} / {fragments.length} collected</span>
      </div>
      <p className="fragment-help">
        {fragments.length === 0 ? 'The mission catalog is unavailable.' :
          completed === fragments.length && collected === fragments.length ? 'All missions and fragments complete.' :
          'Play a mission to unlock its fragment. Walk up to the glowing crystal at that landmark to collect it.'}
      </p>
      <ol className="fragment-list">
        {fragments.map((fragment) => {
          const done = fragment.collected_at !== null
          const unlocked = fragment.completed_at !== null
          const Icon = done ? Check : unlocked ? Diamond : Lock

          return (
            <li key={fragment.slug} className="fragment-item" data-collected={done}>
              <Icon size={15} aria-hidden="true" />
              <span>{fragment.title}</span>
              <span className="sr-only">{done ? 'Collected' : unlocked ? 'Unlocked' : 'Locked'}</span>
              {!unlocked && <button type="button" className="fragment-retry" onClick={() => onMission(fragment)}
                aria-label={`Play ${fragment.title}`}>Play</button>}
              {unlocked && !done && <span className="fragment-secondary">Unlocked</span>}
              {saving.includes(fragment.slug) && <span className="fragment-secondary">Saving…</span>}
              {failed.includes(fragment.slug) && (
                <button type="button" className="fragment-retry" onClick={() => onRetry(fragment.slug)}
                  aria-label={`Retry ${fragment.title} pickup`}>Retry</button>
              )}
            </li>
          )
        })}
      </ol>
      {notice && <p className="fragment-notice" role="status">{notice}</p>}
    </section>
  )
}
