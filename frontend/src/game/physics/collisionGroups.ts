import { interactionGroups } from '@react-three/rapier'

// The walking controller resolves against the terrain and mountain perimeter.
export const walkingTerrainGroups = interactionGroups([0, 4], [0, 2])

export const cameraCollisionGroups = interactionGroups(2, [0])
