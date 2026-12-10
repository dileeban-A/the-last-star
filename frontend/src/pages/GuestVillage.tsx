import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Link } from 'react-router-dom'
import { AudioControls } from '@/audio/AudioControls'
import { useVillageAudio } from '@/audio/useVillageAudio'
import { GuestSharing } from '@/pages/GuestSharing'
import { FragmentTracker } from '@/game/collectibles/FragmentTracker'
import { isMissionSlug, type MissionSlug } from '@/game/missions/challenges'
import { MissionDialog } from '@/game/missions/MissionDialog'
import { celebrationView, followView, squareView, villageViews, type VillageView } from '@/game/world/villageLayout'
import { collectGuestFragment, restoreGuestStar, type GuestFragment, type GuestProgress } from '@/services/fragments'

const GameCanvas = lazy(() => import('@/game/GameCanvas'))

export function GuestVillage({ initialProgress }: { initialProgress: GuestProgress }) {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const audio = useVillageAudio()
  const { play } = audio
  const onFootstep = useCallback(() => play('footstep'), [play])
  const [view, setView] = useState<VillageView>(followView)
  const [fragments, setFragments] = useState(initialProgress.data)
  const [saving, setSaving] = useState<string[]>([])
  const [failed, setFailed] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [mission, setMission] = useState<(GuestFragment & { slug: MissionSlug }) | null>(null)
  const [restored, setRestored] = useState(initialProgress.meta.restored_at !== null)
  const [restoring, setRestoring] = useState(false)
  const [savingRestoration, setSavingRestoration] = useState(false)
  const [restorationError, setRestorationError] = useState('')
  const scene = useRef<HTMLDivElement>(null)
  const requests = useRef(new Map<string, AbortController>())

  useEffect(() => {
    const active = requests.current

    return () => {
      for (const request of active.values()) request.abort()
      active.clear()
    }
  }, [])

  useEffect(() => {
    if (!restoring) return

    const fireworks = window.setTimeout(() => play('fireworks'), 1800)
    const timer = window.setTimeout(() => {
      setRestoring(false)
      setView(squareView)
    }, 6000)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(fireworks)
    }
  }, [play, restoring])

  function playCelebration() {
    play('restoration')
    if (reduceMotion) {
      setView(squareView)
      return
    }

    setView(celebrationView)
    setRestoring(true)
    scene.current?.scrollIntoView({ block: 'nearest' })
  }

  function skipCelebration() {
    setRestoring(false)
    setView(squareView)
  }

  function restore() {
    if (requests.current.has('restoration')) return

    const request = new AbortController()
    requests.current.set('restoration', request)
    setSavingRestoration(true)
    setRestorationError('')
    void restoreGuestStar(request.signal)
      .then(() => {
        if (request.signal.aborted) return
        setRestored(true)
        playCelebration()
      })
      .catch(() => {
        if (!request.signal.aborted) setRestorationError('Could not restore the star. Try again.')
      })
      .finally(() => {
        if (request.signal.aborted) return
        requests.current.delete('restoration')
        setSavingRestoration(false)
      })
  }

  const canRestore = fragments.length === 5 && fragments.every((fragment) => fragment.completed_at && fragment.collected_at)

  const collect = useCallback((slug: string) => {
    const fragment = fragments.find((entry) => entry.slug === slug)
    if (!fragment || fragment.collected_at !== null || fragment.completed_at === null || requests.current.has(slug)) return

    const request = new AbortController()
    requests.current.set(slug, request)
    setSaving((previous) => [...previous, slug])
    setFailed((previous) => previous.filter((entry) => entry !== slug))

    void collectGuestFragment(slug, request.signal)
      .then((collected) => {
        if (request.signal.aborted) return

        setFragments((previous) => previous.map((entry) => entry.slug === slug ? collected : entry))
        setNotice(`${collected.title} fragment collected.`)
        play('fragment')
      })
      .catch(() => {
        if (request.signal.aborted) return

        setFailed((previous) => [...previous, slug])
        setNotice(`Could not save the ${fragment.title} fragment. Retry to keep it.`)
      })
      .finally(() => {
        if (request.signal.aborted) return

        requests.current.delete(slug)
        setSaving((previous) => previous.filter((entry) => entry !== slug))
      })
  }, [fragments, play])

  return (
    <main className="game-shell">
      <header className="game-header">
        <h1>Christmas village</h1>
        <nav className="sharing-actions" aria-label="Village navigation">
          <Link to="/leaderboard">Leaderboard</Link>
          <Link to="/">Return to The Last Star</Link>
        </nav>
      </header>
      <div className="game-toolbar">
        <AudioControls {...audio} />
        <div className="village-views" role="group" aria-label="Village viewpoints">
          {villageViews.map((location) => (
            <button key={location.id} className="village-view" type="button" aria-pressed={view.id === location.id} disabled={restoring}
              onClick={() => setView(location)}>
              {location.label}
            </button>
          ))}
        </div>
        <div className="mobile-village-view">
          <label htmlFor="mobile-village-viewpoint">Viewpoint</label>
          <select id="mobile-village-viewpoint" value={restoring ? 'celebration' : view.id} disabled={restoring} onChange={(event) => {
            const location = villageViews.find((candidate) => candidate.id === event.target.value)
            if (location) setView(location)
          }}>
            {restoring && <option value="celebration">Star restoration</option>}
            {villageViews.map((location) => <option key={location.id} value={location.id}>{location.label}</option>)}
          </select>
        </div>
      </div>
      {(restored || canRestore) && (
        <section className="restoration-panel" aria-label="Star restoration">
          <p role="status">{restored ? restoring ? 'The fragments are coming together…' : 'The Christmas star is restored.' : 'The five fragments are ready to reunite.'}</p>
          {restored ? restoring ? (
            <button className="retry-button" type="button" onClick={skipCelebration}>Skip celebration</button>
          ) : !reduceMotion && (
            <button className="retry-button" type="button" onClick={playCelebration}>Replay celebration</button>
          ) : (
            <button className="journey-button" type="button" onClick={restore} disabled={savingRestoration}>
              {savingRestoration ? 'Restoring…' : 'Restore the star'}
            </button>
          )}
          {restorationError && <p role="alert" className="landing-error">{restorationError}</p>}
        </section>
      )}
      <div ref={scene}>
        <Suspense fallback={<div className="game-viewport game-render-feedback" role="status">Loading the village…</div>}>
          <GameCanvas view={view} onResetView={() => setView(followView)} fragments={fragments} onCollect={collect}
            restoring={restoring} restored={restored} missionOpen={mission !== null} onFootstep={onFootstep} />
        </Suspense>
      </div>
      <FragmentTracker fragments={fragments} saving={saving} failed={failed} notice={notice} onRetry={collect}
        onMission={(fragment) => {
          if (!restoring && isMissionSlug(fragment.slug)) setMission({ ...fragment, slug: fragment.slug })
        }} />
      {restored && <GuestSharing initialName={initialProgress.meta.leaderboard_name} />}
      {mission && <MissionDialog mission={mission} onClose={() => setMission(null)} onSolved={(progress) => {
        setFragments((previous) => previous.map((entry) => entry.slug === progress.slug ? progress : entry))
        play('mission')
      }} />}
    </main>
  )
}
