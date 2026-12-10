import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import { Vector3 } from 'three'
import type { PlayerMovement } from '@/game/player/playerMovement'
import { cameraCollisionGroups } from '@/game/physics/collisionGroups'
import { railwayCoachName, railwayEngineName } from '@/game/world/railwayLayout'
import type { VillageView } from '@/game/world/villageLayout'

const sphereRotation = { x: 0, y: 0, z: 0, w: 1 }

export function FollowCamera({ view, transform, reducedMotion, spawnRevision, riding }: {
  view: VillageView
  transform: PlayerMovement
  reducedMotion: boolean
  spawnRevision: number
  riding: boolean
}) {
  const { world, rapier } = useRapier()
  const probe = useMemo(() => new rapier.Ball(0.28), [rapier])
  const { camera, invalidate, size } = useThree()
  const scene = useThree((state) => state.scene)
  const snap = useRef(true)
  const vectors = useRef({ anchor: new Vector3(), target: new Vector3(), desired: new Vector3(), direction: new Vector3() })

  useLayoutEffect(() => {
    snap.current = true
    invalidate(4)
  }, [invalidate, size.width, size.height, spawnRevision, view, riding])

  useFrame((_, delta) => {
    if (size.width === 0 || size.height === 0) return

    const aspect = size.width / size.height
    if (riding || view.id === 'railway') {
      const engine = scene.getObjectByName(riding ? railwayCoachName : railwayEngineName)
      if (engine) {
        const { x, z } = engine.position
        const { target, direction } = vectors.current
        const portrait = Math.max(1, 0.9 / aspect)
        direction.set(Math.cos(engine.rotation.y), 0, -Math.sin(engine.rotation.y))
        const lead = riding ? 1.5 : -2.7
        target.set(x + Math.sin(engine.rotation.y) * lead, 1.3, z + Math.cos(engine.rotation.y) * lead)
        const distance = (riding ? 6.3 : 13) * portrait
        camera.position.set(target.x + direction.x * distance - Math.sin(engine.rotation.y) * (riding ? 2.8 : 0),
          (riding ? 5.6 : 11) * portrait, target.z + direction.z * distance - Math.cos(engine.rotation.y) * (riding ? 2.8 : 0))
        camera.lookAt(target)
        snap.current = false
        return
      }
    }

    if (view.id !== 'follow') {
      if (!snap.current) return
      const distance = Math.max(1, (view.id === 'square' ? 1.05 : 0.82) / aspect)
      const [x, y, z] = view.position
      const [targetX, targetY, targetZ] = view.target
      camera.position.set(targetX + (x - targetX) * distance, targetY + (y - targetY) * distance, targetZ + (z - targetZ) * distance)
      camera.lookAt(...view.target)
      snap.current = false
      return
    }

    const { x, y, z } = transform.getState()
    const { anchor, target, desired, direction } = vectors.current
    target.set(x, y + 1.65, z)

    if (snap.current || reducedMotion) anchor.copy(target)
    else anchor.lerp(target, 1 - Math.exp(-11 * Math.min(delta, 0.075)))

    const portrait = Math.max(1, 0.85 / aspect)
    desired.set(anchor.x, anchor.y + 4.4 * portrait, anchor.z + 8.7 * portrait)
    direction.subVectors(desired, target)
    const distance = direction.length()
    direction.divideScalar(distance)

    const hit = world.castShape(
      target, sphereRotation, direction, probe, 0.08, distance, true,
      rapier.QueryFilterFlags.EXCLUDE_KINEMATIC | rapier.QueryFilterFlags.EXCLUDE_SENSORS,
      cameraCollisionGroups,
    )
    const safeDistance = hit ? Math.max(0.22, hit.time_of_impact - 0.05) : distance
    camera.position.copy(target).addScaledVector(direction, safeDistance)
    camera.lookAt(target)
    snap.current = false
  })

  return null
}
