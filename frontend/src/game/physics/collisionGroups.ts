import { interactionGroups } from '@react-three/rapier'

// The invisible village boundary stops the elf while leaving the follow camera free to frame the edge.
export const boundaryGroups = interactionGroups(1, [0])
export const cameraCollisionGroups = interactionGroups(2, [0])
