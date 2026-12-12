import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { challenges, type MissionSlug } from '@/game/missions/challenges'
import { completeGuestMission, missionSaveError, type GuestFragment } from '@/services/fragments'

export function MissionDialog({ mission, onSolved, onClose }: {
  mission: GuestFragment & { slug: MissionSlug }
  onSolved: (progress: GuestFragment) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const request = useRef<AbortController | null>(null)
  const [moves, setMoves] = useState<number[]>([])
  const [dials, setDials] = useState([0, 0, 0])
  const [showPattern, setShowPattern] = useState(false)
  const [practiced, setPracticed] = useState(false)
  const [solved, setSolved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const challenge = challenges[mission.slug]

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => {
      element?.close()
      request.current?.abort()
    }
  }, [])

  const length = 'length' in challenge ? challenge.length :
    challenge.kind === 'workshop' ? challenge.parcels.length :
    challenge.kind === 'sleigh' ? challenge.obstacles.length : challenge.dials.length
  const ready = challenge.kind === 'bells' || moves.length === length

  function playMove(index: number) {
    if (challenge.kind === 'sleigh') {
      const lane = challenge.obstacles[moves.length]?.[index]
      if (!lane) return
      if (lane !== 'Clear') {
        setError(`${challenge.options[index]} is blocked by ${lane.toLowerCase()}. Pick the lane marked Clear to pass this gate.`)
        return
      }
    }

    setMoves((current) => current.length < length ? [...current, index] : current)
    setError('')
  }

  function clear() {
    setMoves([])
    setDials([0, 0, 0])
    setError('')
  }

  function submit() {
    if (!ready || request.current || solved) return

    const task = new AbortController()
    request.current = task
    setSaving(true)
    setError('')
    void completeGuestMission(mission.slug, challenge.kind === 'bells' ? dials : moves, task.signal)
      .then((progress) => {
        if (task.signal.aborted) return
        setSolved(true)
        onSolved(progress)
      })
      .catch((cause) => {
        if (!task.signal.aborted) setError(missionSaveError(cause))
      })
      .finally(() => {
        if (task.signal.aborted) return
        request.current = null
        setSaving(false)
      })
  }

  return (
    <dialog ref={dialog} className="mission-dialog" aria-labelledby="mission-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}>
      <div className="mission-dialog-heading">
        <h2 id="mission-title">{mission.title}</h2>
        <button className="mission-close" type="button" aria-label="Close mission" onClick={onClose}>
          <X size={21} aria-hidden="true" />
        </button>
      </div>
      {solved ? (
        <div className="mission-board">
          <p role="status">{mission.collected_at ? 'Mission complete.' : 'Mission complete. The fragment is now glowing at this landmark.'}</p>
          <button className="retry-button" type="button" onClick={onClose}>Return to the village</button>
        </div>
      ) : (
        <div className="mission-board">
          <p>{challenge.brief}</p>
          {challenge.kind === 'lantern' && <p className="mission-clue">{challenge.clue}</p>}
          {challenge.kind === 'chimes' && (
            <>
              <button className="retry-button" type="button" disabled={saving} onClick={() => {
                setShowPattern(!showPattern)
                setPracticed(true)
                if (!showPattern) clear()
              }}>{showPattern ? 'Hide pattern' : 'Show pattern'}</button>
              {showPattern && <p className="mission-clue">{challenge.pattern.join(' → ')}</p>}
            </>
          )}
          {challenge.kind === 'workshop' && moves.length < length && (
            <p className="mission-clue" aria-live="polite">Gift {moves.length + 1} of {length} · {challenge.parcels[moves.length]}</p>
          )}
          {challenge.kind === 'sleigh' && moves.length < length && (
            <p className="mission-clue" aria-live="polite">Gate {moves.length + 1} of {length}</p>
          )}
          {(challenge.kind !== 'sleigh' || !ready) && <div className="mission-options">
            {challenge.kind === 'bells' ? challenge.dials.map((label, index) => (
              <button type="button" className="village-view" key={label} disabled={saving} onClick={() => {
                setDials((current) => current.map((position, dial) => dial === index ? (position + 1) % 4 : position))
                setError('')
              }}>{label} · {challenge.options[dials[index]]}</button>
            )) : challenge.options.map((label, index) => (
              <button type="button" className="village-view" key={label} onClick={() => playMove(index)}
                disabled={saving || ready || (challenge.kind === 'chimes' && (!practiced || showPattern))}>
                {label}{challenge.kind === 'sleigh' && !ready ? ` · ${challenge.obstacles[moves.length][index]}` : ''}
              </button>
            ))}
          </div>}
          {challenge.kind === 'sleigh' ? (
            <p className="mission-sequence" aria-live="polite">
              {ready ? 'All gates passed. Finish the run to unlock the fragment.' : `${moves.length} of ${length} gates passed`}
            </p>
          ) : challenge.kind !== 'bells' && (
            <p className="mission-sequence" aria-live="polite">
              {moves.length} / {length} selected{moves.length ? ` · ${moves.map((move) => challenge.options[move]).join(', ')}` : ''}
            </p>
          )}
          {error && <p className="landing-error" role="alert">{error}</p>}
          <div className="mission-actions">
            <button className="retry-button" type="button" disabled={saving} onClick={clear}>
              {challenge.kind === 'sleigh' ? 'Restart run' : 'Clear attempt'}
            </button>
            {(challenge.kind !== 'sleigh' || ready) && (
              <button className="village-view" type="button" disabled={saving || !ready} onClick={submit}>
                {saving ? 'Saving…' : challenge.kind === 'sleigh' ? 'Finish run' : 'Submit attempt'}
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
