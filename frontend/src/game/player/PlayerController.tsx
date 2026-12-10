import { useEffect, useRef, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useAfterPhysicsStep, useBeforePhysicsStep, useRapier, type RapierCollider, type RapierRigidBody } from '@react-three/rapier'
import { Vector3 } from 'three'
import type { MovementInput } from '@/game/controls/movementInput'
import { ElfPlayer } from '@/game/player/ElfPlayer'
import { playerBodyName, playerSpawn, type PlayerMovement } from '@/game/player/playerMovement'

export function PlayerController({ input, transform, animate, onReady, spawnRevision, onFootstep, riding }: {
  input: MovementInput
  transform: PlayerMovement
  animate: boolean
  onReady: () => void
  onFootstep: () => void
  riding: boolean
  spawnRevision: number
}) {
  const body = useRef<RapierRigidBody>(null)
  const capsule = useRef<RapierCollider>(null)
  const controller = useRef<ReturnType<ReturnType<typeof useRapier>['world']['createCharacterController']>>(null)
  const verticalSpeed = useRef(0)
  const grounded = useRef(false)
  const appliedReset = useRef(spawnRevision)
  const walk = useRef({ heading: transform.getState().heading, walking: false })
  const vectors = useRef({ forward: new Vector3(), right: new Vector3(), desired: new Vector3() })
  const { world, rapier } = useRapier()
  const { camera, invalidate } = useThree()
  const [initialPosition] = useState<[number, number, number]>(() => {
    const { x, y, z } = transform.getState()
    return [x, y, z]
  })

  useEffect(() => {
    const character = world.createCharacterController(0.025)
    character.enableAutostep(0.24, 0.32, false)
    character.enableSnapToGround(0.28)
    controller.current = character
    onReady()
    invalidate()

    return () => {
      controller.current = null
      world.removeCharacterController(character)
    }
  }, [invalidate, onReady, world])

  useEffect(() => input.subscribe(() => invalidate(4)), [input, invalidate])

  useBeforePhysicsStep((physicsWorld) => {
    const rigidBody = body.current
    const collider = capsule.current
    const character = controller.current
    if (!rigidBody || !collider || !character) return

    if (appliedReset.current !== spawnRevision) {
      appliedReset.current = spawnRevision
      verticalSpeed.current = 0
      grounded.current = false
      walk.current = { heading: playerSpawn.heading, walking: false }
      rigidBody.setTranslation(playerSpawn, true)
      rigidBody.setNextKinematicTranslation(playerSpawn)
      invalidate()
      return
    }

    const dt = physicsWorld.timestep
    const held = Object.values(input.getState().sources)
    const horizontal = Number(held.includes('right')) - Number(held.includes('left'))
    const vertical = Number(held.includes('forward')) - Number(held.includes('back'))
    const requested = horizontal !== 0 || vertical !== 0
    if (!requested && grounded.current) {
      walk.current.walking = false
      rigidBody.sleep()
      return
    }

    if (rigidBody.isSleeping()) rigidBody.wakeUp()
    const { forward, right, desired } = vectors.current
    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    right.set(-forward.z, 0, forward.x)
    desired.copy(forward).multiplyScalar(vertical).addScaledVector(right, horizontal).normalize().multiplyScalar(5.4 * dt)
    verticalSpeed.current = grounded.current ? 0 : Math.max(-18, verticalSpeed.current + physicsWorld.gravity.y * dt)
    desired.y = grounded.current ? -0.025 : verticalSpeed.current * dt

    character.computeColliderMovement(collider, desired, rapier.QueryFilterFlags.EXCLUDE_SENSORS)
    const movement = character.computedMovement()
    const current = rigidBody.translation()
    rigidBody.setNextKinematicTranslation({
      x: current.x + movement.x,
      y: current.y + movement.y,
      z: current.z + movement.z,
    })

    grounded.current = character.computedGrounded()
    walk.current.walking = Math.hypot(movement.x, movement.z) > 0.001
    if (requested) walk.current.heading = Math.atan2(desired.x, desired.z)
    if (requested || !grounded.current) invalidate()
  })

  useAfterPhysicsStep(() => {
    if (!body.current) return

    const { x, y, z } = body.current.translation()
    const { heading, walking } = walk.current
    const previous = transform.getState()
    if (x !== previous.x || y !== previous.y || z !== previous.z ||
        heading !== previous.heading || walking !== previous.walking) {
      transform.setState({ x, y, z, heading, walking })
    }
  })

  return (
    <RigidBody ref={body} name={playerBodyName} type="kinematicPosition" colliders={false} position={initialPosition}>
      <CapsuleCollider ref={capsule} args={[0.84, 0.36]} position={[0, 1.2, 0]} />
      {!riding && <ElfPlayer transform={transform} animate={animate} onFootstep={onFootstep} />}
    </RigidBody>
  )
}
