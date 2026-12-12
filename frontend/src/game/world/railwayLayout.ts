import { CatmullRomCurve3, Vector3 } from 'three'

export const railwayEngineName = 'Christmas steam train'
export const railwayCoachName = 'Christmas passenger carriage'
export const railwayGiftCarName = 'First gift carriage'

export const trainHitboxes = [
  { name: railwayEngineName, halfWidth: 0.94, halfLength: 2.12 },
  { name: railwayGiftCarName, halfWidth: 0.89, halfLength: 1.52 },
  { name: railwayCoachName, halfWidth: 0.97, halfLength: 1.64 },
] as const

export const stationBoardingPoint = { x: 0, z: 16.8 }
export const stationBoardingRadius = 2.5
export const stationDwellSeconds = 6

const route = [
  [-4, 23], [-16, 23], [-29, 29], [-40, 20], [-39, 5], [-48, -8],
  [-42, -28], [-24, -39], [-10, -32], [10, -43], [32, -37], [42, -23],
  [35, -8], [45, 7], [37, 24], [22, 34], [9, 23],
]

export const railwayCurve = new CatmullRomCurve3(route.map(([x, z]) => new Vector3(x, 0, z)), true)
railwayCurve.arcLengthDivisions = 1000
export const railwayLength = railwayCurve.getLength()

const clearanceSamples = railwayCurve.getSpacedPoints(360)
const tripSeconds = railwayLength / 10.5 + 1.2

export function railwayState(time: number) {
  const cycle = time % (stationDwellSeconds + tripSeconds)
  const run = Math.max(0, cycle - stationDwellSeconds)
  const ramp = 1.2
  const rampDistance = (t: number) => t * t / (2 * ramp)
  const distance = run <= ramp ? rampDistance(run) :
    run >= tripSeconds - ramp ? tripSeconds - ramp - rampDistance(tripSeconds - run) : run - ramp / 2

  return { stopped: cycle < stationDwellSeconds, progress: distance / (tripSeconds - ramp) }
}

export function clearsRailway(x: number, z: number) {
  return clearanceSamples.every((point) => (point.x - x) ** 2 + (point.z - z) ** 2 > 3.15 ** 2)
}
