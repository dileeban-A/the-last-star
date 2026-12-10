import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getGreeting, type GreetingCard } from '@/services/sharing'

function Greeting({ id }: { id: string }) {
  const [card, setCard] = useState<GreetingCard | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void getGreeting(id, controller.signal).then((result) => {
      if (!controller.signal.aborted) setCard(result)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [id, attempt])

  return (
    <main className="landing sharing-page">
      <meta name="robots" content="noindex" />
      <div className="landing-art" aria-hidden="true" />
      <section className="sharing-card greeting-card">
        <Sparkles className="greeting-star" size={35} aria-hidden="true" />
        {failed ? <>
          <h1>Christmas greeting</h1>
          <p role="alert">Could not load this greeting.</p>
          <button className="retry-button" type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Try again</button>
        </> : card ? <>
          <h1>Merry Christmas, {card.recipient}!</h1>
          <p className="greeting-message">{card.message}</p>
          <p className="greeting-sender">From {card.sender}</p>
        </> : card === null ? (
          <h1>This greeting could not be found.</h1>
        ) : <p role="status">Opening your greeting…</p>}
        <Link className="sharing-link" to="/">Visit The Last Star</Link>
      </section>
    </main>
  )
}

export function GreetingPage() {
  const { id = '' } = useParams()
  return <Greeting key={id} id={id} />
}
