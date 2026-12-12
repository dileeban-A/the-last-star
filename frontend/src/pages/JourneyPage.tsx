import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getGuestProgress, type GuestProgress } from '@/services/fragments'

const GuestVillage = lazy(() => import('@/pages/GuestVillage').then((module) => ({ default: module.GuestVillage })))

export function JourneyPage() {
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [progress, setProgress] = useState<GuestProgress | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    void getGuestProgress(controller.signal)
      .then((catalog) => {
        if (controller.signal.aborted) return
        setProgress(catalog)
        setState(catalog === null ? 'missing' : 'ready')
      })
      .catch(() => {
        if (!controller.signal.aborted) setState('error')
      })
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setState('loading')
    setAttempt((previous) => previous + 1)
  }

  if (state === 'ready' && progress) {
    return (
      <Suspense fallback={<main className="home-shell" role="status">Loading the village…</main>}>
        <GuestVillage initialProgress={progress} onRestart={retry} />
      </Suspense>
    )
  }

  return (
    <main className="landing journey-page">
      <div className="landing-art" aria-hidden="true" />
      <section className="journey-panel">
        <h1>Your journey</h1>
        {state === 'loading' && <p role="status">Loading your guest progress…</p>}
        {state === 'missing' && <p>Begin as a guest from the home page to start your journey.</p>}
        {state === 'error' && <>
          <p role="alert">Could not load your guest progress.</p>
          <button className="retry-button" type="button" onClick={retry}>Try again</button>
        </>}
        <Link to="/">Return to The Last Star</Link>
      </section>
    </main>
  )
}
