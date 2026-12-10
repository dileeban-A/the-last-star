import { CuboidCollider } from '@react-three/rapier'
import { boundaryGroups } from '@/game/physics/collisionGroups'
import { playerBounds } from '@/game/player/playerMovement'

const { minX, maxX, minZ, maxZ } = playerBounds
const centerX = (minX + maxX) / 2
const centerZ = (minZ + maxZ) / 2
const halfWidth = (maxX - minX) / 2
const halfDepth = (maxZ - minZ) / 2


export function VillageBounds() {
  return (
    <>
      <CuboidCollider args={[110, 0.4, 110]} position={[0, -0.4, 0]} />
      <CuboidCollider collisionGroups={boundaryGroups} args={[0.5, 3, halfDepth + 1]} position={[minX - 0.5, 2, centerZ]} />
      <CuboidCollider collisionGroups={boundaryGroups} args={[0.5, 3, halfDepth + 1]} position={[maxX + 0.5, 2, centerZ]} />
      <CuboidCollider collisionGroups={boundaryGroups} args={[halfWidth + 1, 3, 0.5]} position={[centerX, 2, minZ - 0.5]} />
      <CuboidCollider collisionGroups={boundaryGroups} args={[halfWidth + 1, 3, 0.5]} position={[centerX, 2, maxZ + 0.5]} />
    </>
  )
}
