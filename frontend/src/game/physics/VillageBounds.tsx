import { CuboidCollider } from '@react-three/rapier'
import { walkingTerrainGroups } from '@/game/physics/collisionGroups'

export function VillageBounds() {
  return <CuboidCollider collisionGroups={walkingTerrainGroups} args={[280, 0.4, 280]} position={[0, -0.4, 0]} />
}
