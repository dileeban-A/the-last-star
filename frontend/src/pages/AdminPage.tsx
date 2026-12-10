import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AdminDashboard } from '@/pages/AdminDashboard'
import { adminSignInMessage, getAdminSession, signIn, signOut } from '@/services/admin'

export function AdminPage() {
  const [admin, setAdmin] = useState<Awaited<ReturnType<typeof getAdminSession>>>(null)
  const [checking, setChecking] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const expireSession = useCallback(() => {
    setAdmin(null)
    setError('Your admin session ended. Sign in again.')
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    void getAdminSession(controller.signal)
      .then((session) => {
        if (!controller.signal.aborted) setAdmin(session)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not check the current session.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false)
      })

    return () => controller.abort()
  }, [])

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setSubmitting(true)
    setError('')

    try {
      setAdmin(await signIn(String(values.get('email')), String(values.get('password'))))
      form.reset()
    } catch (error) {
      setError(adminSignInMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSignOut() {
    setSubmitting(true)
    setError('')

    try {
      await signOut()
      setAdmin(null)
    } catch {
      setError('Could not sign out. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (admin) {
    return <AdminDashboard adminName={admin.name} signingOut={submitting} sessionError={error}
      onSignOut={() => void handleSignOut()} onSessionExpired={expireSession} />
  }

  return (
    <main className="home-shell">
      <section className="w-full max-w-md rounded-2xl border border-snow/15 bg-midnight p-6 sm:p-8">
        <Link to="/" className="text-sm text-champagne underline underline-offset-4">The Last Star</Link>
        <h1 className="mt-5 font-serif text-3xl">Admin sign in</h1>
        {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
        {checking ? <p role="status" className="mt-5">Checking session…</p> : (
          <form className="mt-5 grid gap-4" onSubmit={handleSignIn}>
            <label className="grid gap-2 text-sm">
              Email
              <input className="rounded-lg border border-snow/25 px-3 py-2" name="email" type="email"
                autoComplete="username" required maxLength={254} />
            </label>
            <label className="grid gap-2 text-sm">
              Password
              <input className="rounded-lg border border-snow/25 px-3 py-2" name="password" type="password"
                autoComplete="current-password" required maxLength={72} />
            </label>
            <button type="submit" className="retry-button justify-self-start" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
