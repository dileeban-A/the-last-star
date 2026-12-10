import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BallCollider, useRapier } from '@react-three/rapier'
import type { Group } from 'three'
import { playerBodyName } from '@/game/player/playerMovement'
import type { GuestFragment } from '@/services/fragments'

const placements: Record<string, { position: [number, number, number]; color: string }> = {
  'lantern-trail': { position: [-10.4, 1.25, 11], color: '#ff9f6a' },
  'frozen-chimes': { position: [-16, 1.25, -6], color: '#7ee6ff' },
  'workshop-rescue': { position: [9, 1.25, -5.7], color: '#ffdb75' },
  'sleigh-run': { position: [14.4, 1.25, 12], color: '#83eac6' },
  'bell-tower': { position: [0, 1.25, -13.2], color: '#c5acff' },
}

function Fragment({ position, color, animate, onTouch }: {
  position: [number, number, number]
  color: string
  animate: boolean
  onTouch: () => void
}) {
  const { rapier } = useRapier()
  const crystal = useRef<Group>(null)
  const elapsed = useRef(0)

  useFrame((_, delta) => {
    const model = crystal.current
    if (!model || !animate) return

    elapsed.current += Math.min(delta, 0.05)
    model.rotation.y = elapsed.current * 0.95
    model.position.y = Math.sin(elapsed.current * 1.7) * 0.16
  })

  return (
    <group position={position}>
      <BallCollider sensor args={[0.86]}
        activeCollisionTypes={rapier.ActiveCollisionTypes.KINEMATIC_FIXED}
        onIntersectionEnter={({ other }) => {
          if (other.rigidBodyObject?.name === playerBodyName) onTouch()
        }}
      />
      <group ref={crystal}>
        <mesh scale={[0.74, 1.4, 0.74]} rotation={[0, 0, Math.PI / 8]}>
          <octahedronGeometry args={[0.63]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.73} roughness={0.26} metalness={0.12} flatShading />
        </mesh>
      </group>
      <mesh position={[0, -0.97, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 0.64, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.72} />
      </mesh>
    </group>
  )
}

export function StarFragments({ fragments, animate, onCollect }: {
  fragments: GuestFragment[]
  animate: boolean
  onCollect: (slug: string) => void
}) {
  return fragments.map((fragment) => {
    const placement = placements[fragment.slug]
    if (fragment.collected_at !== null || fragment.completed_at === null || !placement) return null

    return <Fragment key={fragment.slug} {...placement} animate={animate} onTouch={() => onCollect(fragment.slug)} />
  })
}
