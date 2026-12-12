import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Link } from 'react-router-dom'
import { AudioControls } from '@/audio/AudioControls'
import { useVillageAudio } from '@/audio/useVillageAudio'
import { GuestSharing } from '@/pages/GuestSharing'
import { FragmentTracker } from '@/game/collectibles/FragmentTracker'
import { santaWideLapSeconds } from '@/game/world/santaFlightRoute'
import { celebrationView, followView, squareView, villageViews, type VillageView } from '@/game/world/villageLayout'
import { collectGuestFragment, recordGuestRailwayLap, restoreGuestStar, type GuestProgress } from '@/services/fragments'
import { restartGuestSession } from '@/services/guest'

const GameCanvas = lazy(() => import('@/game/GameCanvas'))

const railwayPiece = 'northeast-pine'

export function GuestVillage({ initialProgress, onRestart }: { initialProgress: GuestProgress; onRestart: () => void }) {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const audio = useVillageAudio()
  const { play, stop } = audio
  const onFootstep = useCallback(() => play('footstep'), [play])
  const [view, setView] = useState<VillageView>(followView)
  const [fragments, setFragments] = useState(initialProgress.data)
  const [lapComplete, setLapComplete] = useState(initialProgress.meta.railway_lap_complete)
  const [lapSaveFailed, setLapSaveFailed] = useState(false)
  const [saving, setSaving] = useState<string[]>([])
  const [failed, setFailed] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [nearPedestal, setNearPedestal] = useState(false)
  const [restored, setRestored] = useState(initialProgress.meta.restored_at !== null)
  const [santaSquarePass, setSantaSquarePass] = useState<'pending' | 'playing' | 'done'>('pending')
  const [santaGreeting, setSantaGreeting] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [savingRestoration, setSavingRestoration] = useState(false)
  const [restarting, setRestarting] = useState(false)
  const [restartError, setRestartError] = useState('')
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
    const greeting = window.setTimeout(() => {
      setSantaGreeting(true)
      play('santa')
    }, 3700)
    const timer = window.setTimeout(() => {
      setRestoring(false)
      setView(squareView)
    }, 18000)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(fireworks)
      window.clearTimeout(greeting)
      stop('santa')
    }
  }, [play, restoring, stop])

  useEffect(() => {
    if (!restored || restoring || reduceMotion || view.id !== 'square' || santaSquarePass !== 'pending') return

    const timer = window.setTimeout(() => setSantaSquarePass('playing'), 8000)
    return () => window.clearTimeout(timer)
  }, [reduceMotion, restored, restoring, santaSquarePass, view.id])

  useEffect(() => {
    if (santaSquarePass !== 'playing') return

    if (view.id !== 'square' || restoring || reduceMotion) {
      const cancel = window.setTimeout(() => setSantaSquarePass('done'), 0)
      return () => window.clearTimeout(cancel)
    }

    const greeting = window.setTimeout(() => {
      setSantaGreeting(true)
      play('santa')
    }, 2200)
    const finish = window.setTimeout(() => setSantaSquarePass('done'), santaWideLapSeconds * 1000)
    return () => {
      window.clearTimeout(greeting)
      window.clearTimeout(finish)
      stop('santa')
    }
  }, [play, reduceMotion, restoring, santaSquarePass, stop, view.id])

  function playCelebration() {
    play('restoration')
    if (reduceMotion) {
      setView(squareView)
      return
    }

    setSantaSquarePass('pending')
    setSantaGreeting(false)
    setView(celebrationView)
    setRestoring(true)
    scene.current?.scrollIntoView({ block: 'nearest' })
  }

  function playAgain() {
    if (requests.current.has('restart')) return

    const request = new AbortController()
    requests.current.set('restart', request)
    setRestarting(true)
    setRestartError('')
    void restartGuestSession(request.signal)
      .then(() => {
        if (!request.signal.aborted) onRestart()
      })
      .catch(() => {
        if (request.signal.aborted) return
        setRestartError('Could not start a new hunt. Try again.')
        setRestarting(false)
      })
      .finally(() => requests.current.delete('restart'))
  }

  function skipCelebration() {
    setRestoring(false)
    setView(squareView)
  }

  const canRestore = fragments.length === 10 && fragments.every((fragment) => fragment.collected_at !== null)

  function restore() {
    if (!canRestore || !nearPedestal || restored || requests.current.has('restoration')) return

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

  const finalPieceUnlocked = lapComplete && fragments.every((piece) => piece.slug === railwayPiece || piece.collected_at !== null)

  const recordLap = useCallback(() => {
    if (lapComplete || requests.current.has('railway-lap')) return

    const request = new AbortController()
    requests.current.set('railway-lap', request)
    setLapSaveFailed(false)
    void recordGuestRailwayLap(request.signal)
      .then(() => {
        if (request.signal.aborted) return
        setLapComplete(true)
        setNotice('Full train round complete!')
      })
      .catch(() => {
        if (!request.signal.aborted) setLapSaveFailed(true)
      })
      .finally(() => {
        if (!request.signal.aborted) requests.current.delete('railway-lap')
      })
  }, [lapComplete])

  const collect = useCallback((slug: string) => {
    const fragment = fragments.find((entry) => entry.slug === slug)
    if (!fragment || fragment.collected_at !== null || requests.current.has(slug)) return

    const request = new AbortController()
    requests.current.set(slug, request)
    setSaving((previous) => [...previous, slug])
    setFailed((previous) => previous.filter((entry) => entry !== slug))

    void collectGuestFragment(slug, request.signal)
      .then((collected) => {
        if (request.signal.aborted) return

        setFragments((previous) => previous.map((entry) => entry.slug === slug ? collected : entry))
        setNotice('Star piece found!')
        play('fragment')
      })
      .catch(() => {
        if (request.signal.aborted) return

        setFailed((previous) => [...previous, slug])
        setNotice(`Could not save a star piece. Use Retry pickup to keep it.`)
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
          <p role="status">{restored ? santaGreeting || reduceMotion ? 'Santa: Wishing you a Merry Christmas and a Happy New Year!' : restoring ? 'The fragments are coming together…' : 'The Christmas star is restored.' : nearPedestal ? 'Place the ten pieces on the pedestal to restore the star.' : 'Go to the village center. Walk into the circular plaza with the gold pedestal.'}</p>
          {restored ? restoring ? (
            <button className="retry-button" type="button" onClick={skipCelebration}>Skip celebration</button>
          ) : !reduceMotion && (
            <button className="retry-button" type="button" disabled={restarting} onClick={playCelebration}>Replay celebration</button>
          ) : nearPedestal && (
            <button className="journey-button" type="button" onClick={restore} disabled={savingRestoration}>
              {savingRestoration ? 'Restoring…' : 'Restore the Star'}
            </button>
          )}
          {restored && !restoring && (
            <button className="journey-button" type="button" disabled={restarting} onClick={playAgain}>
              {restarting ? 'Starting…' : 'Play again'}
            </button>
          )}
          {restartError && <p role="alert" className="landing-error">{restartError}</p>}
          {restorationError && <p role="alert" className="landing-error">{restorationError}</p>}
        </section>
      )}
      <FragmentTracker fragments={fragments} saving={saving.length > 0} failed={failed} notice={notice} onRetry={collect} lapComplete={lapComplete} lapSaveFailed={lapSaveFailed} onRetryLap={recordLap} />
      <div ref={scene}>
        <Suspense fallback={<div className="game-viewport game-render-feedback" role="status">Loading the village…</div>}>
          <GameCanvas view={view} onResetView={() => setView(followView)} fragments={finalPieceUnlocked ? fragments : fragments.filter((piece) => piece.slug !== railwayPiece)}
            huntSeed={initialProgress.meta.hunt_seed} onCollect={collect} onRailwayLap={recordLap} santaClosePass={santaSquarePass === 'playing' && !reduceMotion}
            restoring={restoring} restored={restored} pedestalActive={canRestore && !restored} onPedestalProximity={setNearPedestal} onFootstep={onFootstep} />
        </Suspense>
      </div>
      {restored && <GuestSharing initialName={initialProgress.meta.leaderboard_name} />}
    </main>
  )
}
