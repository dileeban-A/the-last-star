import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import type { PlayerMovement } from '@/game/player/playerMovement'
import { cameraCollisionGroups, walkingTerrainGroups } from '@/game/physics/collisionGroups'
import { railwayCoachName, railwayCurve, railwayEngineName } from '@/game/world/railwayLayout'
import { santaFlightRoute, santaSleighName } from '@/game/world/santaFlightRoute'
import type { VillageView } from '@/game/world/villageLayout'

const sphereRotation = { x: 0, y: 0, z: 0, w: 1 }

// Fit the loop in camera space, including room for the rail bed and train above it.
const overviewRoute = railwayCurve.getSpacedPoints(160)
const santaRoutePoints = santaFlightRoute.getSpacedPoints(72).map((point) => point.add(new Vector3(0, 3, 0)))
const overviewWithSanta = [...overviewRoute, ...santaRoutePoints]
const overviewPadding = [-2, 2].flatMap((x) => [-2, 2].flatMap((z) =>
  [0, 4].map((y) => new Vector3(x, y, z)),
))

const followElevation = Math.atan2(4.4, 8.7)

export function FollowCamera({ view, transform, reducedMotion, spawnRevision, riding, orbitEnabled, showSanta, santaClosePass }: {
  view: VillageView
  transform: PlayerMovement
  reducedMotion: boolean
  spawnRevision: number
  riding: boolean
  orbitEnabled: boolean
  showSanta: boolean
  santaClosePass: boolean
}) {
  const { world, rapier } = useRapier()
  const probe = useMemo(() => new rapier.Ball(0.28), [rapier])
  const { camera, gl, invalidate, size } = useThree()
  const scene = useThree((state) => state.scene)
  const snap = useRef(true)
  const boom = useRef(0)
  const orbit = useRef({ azimuth: 0, elevation: followElevation })
  const flybyAim = useMemo(() => ({ matrix: new Matrix4(), rotation: new Quaternion() }), [])
  const vectors = useRef({ anchor: new Vector3(), target: new Vector3(), desired: new Vector3(), direction: new Vector3() })

  useLayoutEffect(() => {
    orbit.current = { azimuth: 0, elevation: followElevation }
  }, [spawnRevision])

  useLayoutEffect(() => {
    snap.current = true
    invalidate(4)
  }, [invalidate, size.width, size.height, spawnRevision, view, riding, showSanta, santaClosePass])

  useLayoutEffect(() => {
    if (!orbitEnabled) return

    const canvas = gl.domElement
    let drag: { id: number; x: number; y: number } | null = null

    function start(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || event.button !== 0 || drag) return
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
      canvas.setPointerCapture(event.pointerId)
      canvas.dataset.orbitDragging = 'true'
    }

    function move(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return
      const angle = orbit.current
      angle.azimuth -= (event.clientX - drag.x) * 0.008
      angle.elevation = MathUtils.clamp(angle.elevation + (event.clientY - drag.y) * 0.006, 0.08, 1.23)
      drag.x = event.clientX
      drag.y = event.clientY
      invalidate()
    }

    function end(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return
      drag = null
      delete canvas.dataset.orbitDragging
    }

    canvas.addEventListener('pointerdown', start)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', end)
    canvas.addEventListener('pointercancel', end)
    canvas.addEventListener('lostpointercapture', end)
    return () => {
      const id = drag?.id
      if (id !== undefined && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
      delete canvas.dataset.orbitDragging
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', end)
      canvas.removeEventListener('pointercancel', end)
      canvas.removeEventListener('lostpointercapture', end)
    }
  }, [gl, invalidate, orbitEnabled])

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

    if (view.id === 'square' && santaClosePass && !riding) {
      const sleigh = scene.getObjectByName(santaSleighName)
      if (sleigh?.visible) {
        const { target, desired } = vectors.current
        const portrait = Math.max(1, 0.9 / aspect)
        target.set(0, 0.8, 1.3).applyQuaternion(sleigh.quaternion).add(sleigh.position)
        desired.set(8 * portrait, 3.4, 5 * portrait).applyQuaternion(sleigh.quaternion).add(sleigh.position)
        const blend = 1 - Math.exp(-4 * Math.min(delta, 0.075))
        camera.position.lerp(desired, blend)
        flybyAim.matrix.lookAt(camera.position, target, camera.up)
        camera.quaternion.slerp(flybyAim.rotation.setFromRotationMatrix(flybyAim.matrix), blend)
        return
      }
    }

    if (view.id !== 'follow') {
      if (!snap.current) return
      const distance = Math.max(1, 0.82 / aspect)
      const [x, y, z] = view.position
      const [targetX, targetY, targetZ] = view.target
      camera.position.set(targetX + (x - targetX) * distance, targetY + (y - targetY) * distance, targetZ + (z - targetZ) * distance)
      camera.lookAt(...view.target)

      if (view.id === 'square') {
        const { target, desired, direction } = vectors.current
        target.set(...view.target)
        direction.subVectors(camera.position, target).normalize()
        const inverse = camera.quaternion.clone().invert()
        const [horizontal, vertical] = [camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]]
        let fitDistance = 0

        for (const point of showSanta ? overviewWithSanta : overviewRoute) {
          for (const padding of overviewPadding) {
            desired.copy(point).add(padding).sub(target).applyQuaternion(inverse)
            const extent = Math.max(Math.abs(desired.x) * horizontal, Math.abs(desired.y) * vertical)
            fitDistance = Math.max(fitDistance, desired.z + extent / 0.88)
          }
        }

        camera.position.copy(target).addScaledVector(direction, fitDistance)
      }

      snap.current = false
      return
    }

    const { x, y, z } = transform.getState()
    const { anchor, target, direction } = vectors.current
    target.set(x, y + 1.65, z)

    const reset = snap.current
    const frameTime = Math.min(delta, 0.075)
    if (reset || reducedMotion) anchor.copy(target)
    else anchor.lerp(target, 1 - Math.exp(-11 * frameTime))

    const portrait = Math.max(1, 0.85 / aspect)
    const { azimuth, elevation } = orbit.current
    const horizontal = Math.cos(elevation)
    direction.set(Math.sin(azimuth) * horizontal, Math.sin(elevation), Math.cos(azimuth) * horizontal)
    const distance = Math.hypot(4.4, 8.7) * portrait

    const hit = world.castShape(
      anchor, sphereRotation, direction, probe, 0.14, distance, true,
      rapier.QueryFilterFlags.EXCLUDE_KINEMATIC | rapier.QueryFilterFlags.EXCLUDE_SENSORS,
      cameraCollisionGroups, undefined, undefined,
      (obstacle) => obstacle.collisionGroups() === walkingTerrainGroups,
    )
    const safeDistance = hit ? Math.max(1.1, hit.time_of_impact - 0.12) : distance
    if (reset || reducedMotion || safeDistance < boom.current) boom.current = safeDistance
    else boom.current += (safeDistance - boom.current) * (1 - Math.exp(-3.5 * frameTime))

    camera.position.copy(anchor).addScaledVector(direction, boom.current)
    camera.lookAt(anchor)
    snap.current = false
  })

  return null
}
