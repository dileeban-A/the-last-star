import type { GuestFragment } from '@/services/fragments'

export function FragmentTracker({ fragments, saving, failed, notice, onRetry }: {
  fragments: GuestFragment[]
  saving: boolean
  failed: string[]
  notice: string
  onRetry: (slug: string) => void
}) {
  const collected = fragments.filter((fragment) => fragment.collected_at !== null).length

  return (
    <section className="fragment-tracker" aria-labelledby="fragment-heading">
      <div className="fragment-heading">
        <h2 id="fragment-heading">Find 10 hidden star pieces</h2>
        <span role="status">{collected} / 10 found</span>
      </div>
      <p className="fragment-help">
        {fragments.length === 0 ? 'The star pieces could not be loaded.' :
          collected === 10 ? 'All ten star pieces found.' :
          'Walk up to glowing pieces to collect them. Check around buildings and behind pine trees.'}
      </p>
      {saving && <p role="status">Saving pickup…</p>}
      {failed.map((slug) => (
        <button key={slug} type="button" className="retry-button" onClick={() => onRetry(slug)}
          aria-label={`Retry pickup near ${fragments.find((piece) => piece.slug === slug)?.title}`}>Retry pickup</button>
      ))}
      {notice && <p className="fragment-notice" role="status">{notice}</p>}
    </section>
  )
}
