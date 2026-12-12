type Spot = [number, number]

const hidingSpots: Spot[] = [
  [-7, 8.2], [10, -13], [5.1, -13.15], [-7, -20.4],
  [16.8, 7.2], [-20.8, 0.25], [-11.4, 15.4], [12.4, 14.35],
  [19.4, 0.5], [-11.2, -11.5], [-4.8, 5.5], [5.9, 11.4],
  [-17.5, 8.4], [-3.55, -18.8], [-14.2, -22.2], [14.3, -0.4],
  [9.8, -21.1], [20.5, 14.5],
]

const railwaySpots: Spot[] = [
  [16.25, -18.6], [18.3, -21], [20.8, -17.6], [15.1, -22.6],
]

export function starPieceLocations(seed: string) {
  let state = Number.parseInt(seed, 16) || 1
  function random() {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 0x100000000
  }

  const spots = hidingSpots.slice()
  for (let index = spots.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1))
    const spot = spots[index]
    spots[index] = spots[swap]
    spots[swap] = spot
  }

  const finalSpot = railwaySpots[Math.floor(random() * railwaySpots.length)]
  return [...spots.slice(0, 9), finalSpot].map(([x, z]): [number, number, number] => [x, 1.05, z])
}
