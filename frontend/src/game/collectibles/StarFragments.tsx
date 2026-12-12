import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BallCollider, useRapier } from '@react-three/rapier'
import type { Group } from 'three'
import { playerBodyName } from '@/game/player/playerMovement'
import type { GuestFragment } from '@/services/fragments'

const placements: Record<string, { position: [number, number, number]; color: string }> = {
  'cottage-step': { position: [-7, 1.05, 8.2], color: '#ffdb75' },
  'workshop-back': { position: [10, 1.05, -13], color: '#ffdb75' },
  'clock-tower-back': { position: [5.1, 1.05, -13.15], color: '#ffdb75' },
  'north-cottage': { position: [-7, 1.05, -20.4], color: '#ffdb75' },
  'eastern-cottage': { position: [16.8, 1.05, 7.2], color: '#ffdb75' },
  'west-pine': { position: [-20.8, 1.05, 0.25], color: '#ffdb75' },
  'southwest-pine': { position: [-11.4, 1.05, 15.4], color: '#ffdb75' },
  'southeast-pine': { position: [12.4, 1.05, 14.35], color: '#ffdb75' },
  'east-pine': { position: [19.4, 1.05, 0.5], color: '#ffdb75' },
  'northeast-pine': { position: [16.25, 1.05, -18.6], color: '#ffdb75' },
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
    if (fragment.collected_at !== null || !placement) return null

    return <Fragment key={fragment.slug} {...placement} animate={animate} onTouch={() => onCollect(fragment.slug)} />
  })
}
