import { useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { enterAsGuest, guestEntryMessage } from '@/services/guest'

export function HomePage() {
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function beginJourney() {
    setPending(true)
    setError('')

    try {
      await enterAsGuest()
      void navigate('/journey')
    } catch (error) {
      setError(guestEntryMessage(error))
      setPending(false)
    }
  }

  return (
    <main className="landing">
      <div className="landing-art" aria-hidden="true" />
      <div className="landing-frame">
        <header className="landing-header">
          <span className="landing-wordmark"><Sparkles size={18} aria-hidden="true" /> The Last Star</span>
          <nav className="sharing-actions" aria-label="Main navigation">
            <Link to="/leaderboard">Leaderboard</Link>
            <Link to="/admin">Admin sign in</Link>
          </nav>
        </header>
        <section className="landing-copy" aria-labelledby="landing-title">
          <h1 id="landing-title">The Last <em>Star</em></h1>
          <p className="landing-tagline">Bring Christmas Back to Life.</p>
          <p className="landing-story">The Christmas star has shattered. Recover its five fragments and bring the light back to a village lost in winter darkness.</p>
          <button className="journey-button" type="button" disabled={pending} onClick={beginJourney}>
            {pending ? 'Opening your journey…' : 'Begin as guest'}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <p className="guest-note">No account required</p>
          {error && <p className="landing-error" role="alert">{error}</p>}
        </section>
      </div>
    </main>
  )
}
