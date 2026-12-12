type Point = [number, number, number]

type FixedViewId = 'square' | 'railway' | 'station' | 'north-station' | 'celebration' | 'lantern-trail' | 'frozen-chimes' | 'workshop-rescue' | 'sleigh-run' | 'bell-tower' | 'clock-tower' | 'church'

export type VillageView =
  | { id: 'follow'; label: string }
  | { id: FixedViewId; label: string; position: Point; target: Point }

export const followView: VillageView = { id: 'follow', label: 'Follow elf' }

export const villageSquareRadius = 5.98

export const squareView: VillageView = { id: 'square', label: 'Village square', position: [0, 31, 42], target: [0, 0, -3] }

export const celebrationView: VillageView = { id: 'celebration', label: 'Star restoration', position: [0, 8, 21], target: [0, 4.2, -3] }

export const villageViews: readonly VillageView[] = [
  followView,
  squareView,
  { id: 'station', label: 'Christmas Station', position: [5, 8, 8], target: [0, 1.2, 20] },
  { id: 'north-station', label: 'North Forest Station', position: [6, 9, -21], target: [0, 1.2, -34] },
  { id: 'railway', label: 'Christmas railway', position: [6, 10, 41], target: [1, 2.6, 19] },
  { id: 'lantern-trail', label: 'Lantern Trail', position: [-10, 8, 26], target: [-9, 0.6, 10] },
  { id: 'frozen-chimes', label: 'Frozen Chimes', position: [-14, 8, 4], target: [-16, 0.45, -8] },
  { id: 'workshop-rescue', label: 'Workshop Rescue', position: [1, 9, 5], target: [9, 1.8, -9] },
  { id: 'sleigh-run', label: 'Sleigh Run', position: [11, 7, 22], target: [15, 1, 10] },
  { id: 'church', label: 'Christmas Church', position: [-8, 9, -6], target: [-14, 3.7, -17] },
  { id: 'clock-tower', label: 'Clock Tower', position: [1, 8.5, 3], target: [5.1, 4.4, -10.4] },
  { id: 'bell-tower', label: 'Bell Tower', position: [6, 12, -0.5], target: [0, 4, -17] },
]
