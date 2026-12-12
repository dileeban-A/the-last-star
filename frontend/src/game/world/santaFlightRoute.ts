import { CatmullRomCurve3, Vector3 } from 'three'

export const santaSleighName = 'Santa and flying reindeer'
export const santaWideLapSeconds = 23

export const santaFlightRoute = new CatmullRomCurve3([
  new Vector3(-27, 15, -12),
  new Vector3(-19, 19, -25),
  new Vector3(2, 22, -30),
  new Vector3(23, 19, -25),
  new Vector3(32, 17, -8),
  new Vector3(25, 15, 14),
  new Vector3(11, 18, 25),
  new Vector3(-10, 21, 23),
  new Vector3(-29, 17, 12),
], true)
