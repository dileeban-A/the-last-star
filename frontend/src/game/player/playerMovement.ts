import { createStore } from 'zustand/vanilla'

export const playerBodyName = 'Guest elf body'

export const playerSpawn = { x: 0, y: 0.025, z: 10, heading: Math.PI, walking: false } as const

export const playerBounds = { minX: -22, maxX: 22, minZ: -22, maxZ: 19 } as const

type PlayerTransform = { x: number; y: number; z: number; heading: number; walking: boolean }

export function createPlayerTransform() {
  return createStore<PlayerTransform>()(() => ({ ...playerSpawn }))
}

export type PlayerMovement = ReturnType<typeof createPlayerTransform>
