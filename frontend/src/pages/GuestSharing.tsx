import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { createGreeting, publishResult, type GreetingCard } from '@/services/sharing'

export function GuestSharing({ initialName }: { initialName: string | null }) {
  const [name, setName] = useState(initialName ?? '')
  const [published, setPublished] = useState(initialName !== null)
  const [scoreMessage, setScoreMessage] = useState('')
  const [greetingMessage, setGreetingMessage] = useState('')
  const [card, setCard] = useState<GreetingCard | null>(null)
  const [scorePending, setScorePending] = useState(false)
  const [greetingPending, setGreetingPending] = useState(false)
  const scoreRequest = useRef<AbortController>(null)
  const greetingRequest = useRef<AbortController>(null)
  const linkField = useRef<HTMLInputElement>(null)

  useEffect(() => () => {
    scoreRequest.current?.abort()
    greetingRequest.current?.abort()
  }, [])

  async function submitScore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (scoreRequest.current) return

    const request = new AbortController()
    scoreRequest.current = request
    setScorePending(true)
    setScoreMessage('')
    try {
      const result = await publishResult(name, request.signal)
      if (request.signal.aborted) return
      setName(result.display_name)
      setPublished(true)
      setScoreMessage('Your result is on the village leaderboard.')
    } catch {
      if (!request.signal.aborted) setScoreMessage('Could not publish your result. Try again.')
    } finally {
      if (!request.signal.aborted) {
        scoreRequest.current = null
        setScorePending(false)
      }
    }
  }

  async function submitGreeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (greetingRequest.current) return

    const fields = new FormData(event.currentTarget)
    const request = new AbortController()
    greetingRequest.current = request
    setGreetingPending(true)
    setGreetingMessage('')
    try {
      const result = await createGreeting({
        sender: String(fields.get('sender')),
        recipient: String(fields.get('recipient')),
        message: String(fields.get('message')),
      }, request.signal)
      if (!request.signal.aborted) {
        setCard(result)
        setGreetingMessage('Your greeting link is ready.')
      }
    } catch {
      if (!request.signal.aborted) setGreetingMessage('Could not create the greeting. Try again.')
    } finally {
      if (!request.signal.aborted) {
        greetingRequest.current = null
        setGreetingPending(false)
      }
    }
  }

  const greetingPath = card ? `/greetings/${card.id}` : ''
  const greetingUrl = greetingPath ? new URL(greetingPath, window.location.origin).href : ''

  async function copyGreeting() {
    try {
      await navigator.clipboard.writeText(greetingUrl)
      setGreetingMessage('Greeting link copied.')
    } catch {
      linkField.current?.focus()
      linkField.current?.select()
      setGreetingMessage('The link is selected. Copy it from the field.')
    }
  }

  return (
    <section className="guest-sharing" aria-label="Share your restored village">
      <form className="sharing-form" onSubmit={submitScore}>
        <h2>Publish your result</h2>
        <p>Your display name and restoration time will appear on the public leaderboard.</p>
        <label>Display name
          <input name="display_name" value={name} onChange={(event) => setName(event.target.value)}
            maxLength={32} autoComplete="nickname" required />
        </label>
        <div className="sharing-actions">
          <button className="retry-button" disabled={scorePending}>
            {scorePending ? 'Publishing…' : published ? 'Update display name' : 'Publish result'}
          </button>
          <Link className="sharing-link" to="/leaderboard">View leaderboard</Link>
        </div>
        {scoreMessage && <p role="status">{scoreMessage}</p>}
      </form>
      <form className="sharing-form" onSubmit={submitGreeting}>
        <h2>Send a Christmas greeting</h2>
        <p>Anyone with the link can read the names and message you include.</p>
        <label>To <input name="recipient" maxLength={40} required /></label>
        <label>From <input name="sender" maxLength={40} required /></label>
        <label>Message <textarea name="message" maxLength={240} rows={3} required /></label>
        <button className="retry-button" disabled={greetingPending}>
          {greetingPending ? 'Creating…' : 'Create greeting link'}
        </button>
        {card && (
          <>
            <label>Greeting link <input ref={linkField} value={greetingUrl} readOnly /></label>
            <div className="sharing-actions">
              <button type="button" className="retry-button" onClick={() => void copyGreeting()}>Copy link</button>
              <Link className="sharing-link" to={greetingPath}>Open greeting</Link>
            </div>
          </>
        )}
        {greetingMessage && <p role="status">{greetingMessage}</p>}
      </form>
    </section>
  )
}
