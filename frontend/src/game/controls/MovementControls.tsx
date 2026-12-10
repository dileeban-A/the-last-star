import { useEffect } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { clearDirections, pressDirection, releaseDirection, type Direction, type MovementInput } from '@/game/controls/movementInput'

const keyboard = new Map<string, Direction>([
  ['KeyW', 'forward'], ['ArrowUp', 'forward'],
  ['KeyA', 'left'], ['ArrowLeft', 'left'],
  ['KeyS', 'back'], ['ArrowDown', 'back'],
  ['KeyD', 'right'], ['ArrowRight', 'right'],
])

const buttons = [
  { direction: 'forward', label: 'Move forward', Icon: ArrowUp },
  { direction: 'left', label: 'Move left', Icon: ArrowLeft },
  { direction: 'back', label: 'Move backward', Icon: ArrowDown },
  { direction: 'right', label: 'Move right', Icon: ArrowRight },
] as const

export function MovementControls({ input, enabled }: { input: MovementInput; enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return

    function onKeyDown(event: KeyboardEvent) {
      const direction = keyboard.get(event.code)
      const target = event.target
      if (!direction || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        (target instanceof Element && target.closest('input, textarea, select, [contenteditable]'))) return

      event.preventDefault()
      pressDirection(input, event.code, direction)
    }

    function onKeyUp(event: KeyboardEvent) {
      releaseDirection(input, event.code)
    }

    function clear() {
      clearDirections(input)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clear)
    document.addEventListener('visibilitychange', clear)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clear)
      document.removeEventListener('visibilitychange', clear)
      clear()
    }
  }, [input, enabled])

  return (
    <div className="movement-pad" role="group" aria-label="Elf movement controls">
      {buttons.map(({ direction, label, Icon }) => {
        const keySource = `button:${direction}`
        return (
          <button key={direction} className="movement-key" data-direction={direction}
            type="button" aria-label={label} disabled={!enabled}
            onContextMenu={(event) => event.preventDefault()}
            onPointerDown={(event) => {
              if (event.button !== 0) return
              event.currentTarget.setPointerCapture(event.pointerId)
              pressDirection(input, `pointer:${event.pointerId}`, direction)
            }}
            onLostPointerCapture={(event) => releaseDirection(input, `pointer:${event.pointerId}`)}
            onPointerUp={(event) => releaseDirection(input, `pointer:${event.pointerId}`)}
            onPointerCancel={(event) => releaseDirection(input, `pointer:${event.pointerId}`)}
            onKeyDown={(event) => {
              if (event.key !== ' ' && event.key !== 'Enter') return
              event.preventDefault()
              pressDirection(input, keySource, direction)
            }}
            onKeyUp={(event) => {
              if (event.key === ' ' || event.key === 'Enter') releaseDirection(input, keySource)
            }}
            onBlur={() => releaseDirection(input, keySource)}
          >
            <Icon size={21} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
