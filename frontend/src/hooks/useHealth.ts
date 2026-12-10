import { useEffect, useState } from 'react'
import { checkHealth, type HealthResult } from '@/services/api'

export function useHealth() {
  const [status, setStatus] = useState<HealthResult | 'loading'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void checkHealth(controller.signal).then((result) => {
      if (!controller.signal.aborted) setStatus(result)
    })
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setStatus('loading')
    setAttempt((previous) => previous + 1)
  }

  return { status, retry }
}
