import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BallCollider, useRapier } from '@react-three/rapier'
import type { Group } from 'three'
import { playerBodyName } from '@/game/player/playerMovement'
import type { GuestFragment } from '@/services/fragments'
import { starPieceLocations } from '@/game/collectibles/starPieceLayout'

const starColor = '#ffdb75'

function Fragment({ position, animate, onTouch }: {
  position: [number, number, number]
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
          <meshStandardMaterial color={starColor} emissive={starColor} emissiveIntensity={0.73} roughness={0.26} metalness={0.12} flatShading />
        </mesh>
      </group>
      <mesh position={[0, -0.97, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 0.64, 24]} />
        <meshBasicMaterial color={starColor} transparent opacity={0.72} />
      </mesh>
    </group>
  )
}

export function StarFragments({ fragments, seed, animate, onCollect }: {
  fragments: GuestFragment[]
  seed: string
  animate: boolean
  onCollect: (slug: string) => void
}) {
  const locations = useMemo(() => starPieceLocations(seed), [seed])

  return fragments.map((fragment, index) => {
    const position = locations[index]
    if (fragment.collected_at !== null || !position) return null

    return <Fragment key={fragment.slug} position={position} animate={animate} onTouch={() => onCollect(fragment.slug)} />
  })
}
