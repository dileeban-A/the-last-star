import { createStore } from 'zustand/vanilla'

export type Direction = 'forward' | 'left' | 'back' | 'right'

export function createMovementInput() {
  return createStore<{ sources: Record<string, Direction> }>()(() => ({ sources: {} }))
}

export type MovementInput = ReturnType<typeof createMovementInput>

export function pressDirection(input: MovementInput, source: string, direction: Direction) {
  const { sources } = input.getState()
  if (sources[source] !== direction) input.setState({ sources: { ...sources, [source]: direction } })
}

export function releaseDirection(input: MovementInput, source: string) {
  const { sources } = input.getState()
  if (!(source in sources)) return

  const next = { ...sources }
  delete next[source]
  input.setState({ sources: next })
}

export function clearDirections(input: MovementInput) {
  if (Object.keys(input.getState().sources).length) input.setState({ sources: {} })
}
