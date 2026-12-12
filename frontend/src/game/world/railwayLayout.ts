import { CatmullRomCurve3, Vector3 } from 'three'

export const railwayEngineName = 'Christmas steam train'
export const railwayCoachName = 'Christmas passenger carriage'
export const railwayGiftCarName = 'First gift carriage'

export const trainHitboxes = [
  { name: railwayEngineName, halfWidth: 0.94, halfLength: 2.12 },
  { name: railwayGiftCarName, halfWidth: 0.89, halfLength: 1.52 },
  { name: railwayCoachName, halfWidth: 0.97, halfLength: 1.64 },
] as const

export const railwayStations = {
  christmas: { name: 'Christmas Station', x: 0, z: 16.8 },
  north: { name: 'North Forest Station', x: 0, z: -30.8 },
} as const
export type RailwayStation = keyof typeof railwayStations
export const stationBoardingRadius = 2.5
export const stationDwellSeconds = 6

const route = [
  [-4, 23], [-16, 23], [-29, 29], [-40, 20], [-39, 5], [-48, -8],
  [-42, -28], [-24, -39], [-12, -37], [0, -37], [12, -37], [32, -37], [42, -23],
  [35, -8], [45, 7], [37, 24], [22, 34], [9, 23],
]

export const railwayCurve = new CatmullRomCurve3(route.map(([x, z]) => new Vector3(x, 0, z)), true)
railwayCurve.arcLengthDivisions = 1000
export const railwayLength = railwayCurve.getLength()

const clearanceSamples = railwayCurve.getSpacedPoints(360)
const northEngineStop = new Vector3(4, 0, -37)
const northStop = clearanceSamples.reduce((best, point, index) =>
  point.distanceToSquared(northEngineStop) < clearanceSamples[best].distanceToSquared(northEngineStop) ? index : best, 0)
  / (clearanceSamples.length - 1)
const ramp = 1.2
const speed = 10.5
const legs = [
  { station: 'christmas', start: 0, end: northStop },
  { station: 'north', start: northStop, end: 1 },
] as const
const timedLegs = legs.map((leg) => ({ ...leg, travel: (leg.end - leg.start) * railwayLength / speed + ramp }))

const cycleSeconds = timedLegs.reduce((sum, leg) => sum + stationDwellSeconds + leg.travel, 0)

export function railwayState(time: number): { station: RailwayStation | null; progress: number } {
  let cycle = time % cycleSeconds
  const leg = cycle < stationDwellSeconds + timedLegs[0].travel ? timedLegs[0] : timedLegs[1]
  if (leg === timedLegs[1]) cycle -= stationDwellSeconds + timedLegs[0].travel
  if (cycle < stationDwellSeconds) return { station: leg.station, progress: leg.start }

  const run = cycle - stationDwellSeconds
  const rampDistance = (seconds: number) => seconds * seconds / (2 * ramp)
  const distance = run <= ramp ? rampDistance(run) :
    run >= leg.travel - ramp ? leg.travel - ramp - rampDistance(leg.travel - run) : run - ramp / 2
  return { station: null, progress: leg.start + distance * speed / railwayLength }
}

export function clearsRailway(x: number, z: number) {
  return clearanceSamples.every((point) => (point.x - x) ** 2 + (point.z - z) ** 2 > 3.15 ** 2)
}
