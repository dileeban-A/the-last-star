import { railwayCurve } from '@/game/world/railwayLayout'

const sections = 64
const fullTurn = Math.PI * 2
const railwayPoints = railwayCurve.getSpacedPoints(360).map(({ x, z }) => ({
  angle: Math.atan2(z, x),
  radius: Math.hypot(x, z),
}))

export const foothillRing = Array.from({ length: sections }, (_, index) => {
  const angle = index * fullTurn / sections
  const closestTrack = railwayPoints.reduce((radius, point) => {
    const difference = Math.atan2(Math.sin(point.angle - angle), Math.cos(point.angle - angle))
    return Math.abs(difference) < 0.32 ? Math.max(radius, point.radius) : radius
  }, 0)
  return { angle, radius: Math.max(36, closestTrack + 6.5), height: 3.5 + (index * 7 % 9) * 0.2 }
})

export function outsideFoothills(x: number, z: number) {
  const angle = (Math.atan2(z, x) + fullTurn) % fullTurn
  const index = Math.floor(angle / fullTurn * sections)
  const start = foothillRing[index]
  const end = foothillRing[(index + 1) % sections]
  return Math.hypot(x, z) > Math.max(start.radius, end.radius) + 3
}
