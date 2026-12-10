import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { PlayerMovement } from '@/game/player/playerMovement'
import { Block } from '@/game/world/VillageBuildings'

type Limb = { side: -1 | 1 }

export function ElfPlayer({ transform, animate, onFootstep, seated = false }: {
  transform: PlayerMovement
  animate: boolean
  onFootstep: () => void
  seated?: boolean
}) {
  const root = useRef<Group>(null)
  const leftLeg = useRef<Group>(null)
  const rightLeg = useRef<Group>(null)
  const leftArm = useRef<Group>(null)
  const rightArm = useRef<Group>(null)
  const walkTime = useRef(0)
  const stepTime = useRef(0)
  useFrame((_, delta) => {
    const elf = root.current
    if (!elf) return

    const { heading, walking } = transform.getState()
    elf.rotation.y = seated ? 0 : heading
    if (walking && !seated) {
      stepTime.current += Math.min(delta, 0.075)
      if (stepTime.current >= 0.32) {
        stepTime.current -= 0.32
        onFootstep()
      }
    } else {
      stepTime.current = 0
    }
    walkTime.current = walking && animate ? walkTime.current + Math.min(delta, 0.05) : 0
    const swing = Math.sin(walkTime.current * 14) * 0.46
    if (leftLeg.current) leftLeg.current.rotation.x = seated ? -1.4 : swing
    if (rightLeg.current) rightLeg.current.rotation.x = seated ? -1.4 : -swing
    if (leftArm.current) leftArm.current.rotation.x = -swing * 0.7
    if (rightArm.current) rightArm.current.rotation.x = swing * 0.7
  })

  return (
    <group ref={root} name="Guest elf">
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.78, 16]} />
        <meshBasicMaterial color="#25324a" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <group ref={leftLeg} position={[-0.24, 0.78, 0]}><ElfLeg side={-1} /></group>
      <group ref={rightLeg} position={[0.24, 0.78, 0]}><ElfLeg side={1} /></group>
      <mesh position={[0, 1.16, 0]}>
        <cylinderGeometry args={[0.42, 0.58, 0.88, 8]} />
        <meshStandardMaterial color="#2e8d68" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.84, 0]}>
        <cylinderGeometry args={[0.55, 0.57, 0.15, 8]} />
        <meshStandardMaterial color="#422e3c" roughness={0.88} />
      </mesh>
      <Block position={[0, 0.86, 0.54]} size={[0.24, 0.2, 0.08]} color="#f2bd63" />
      <group ref={leftArm} position={[-0.43, 1.51, 0]}><ElfArm side={-1} /></group>
      <group ref={rightArm} position={[0.43, 1.51, 0]}><ElfArm side={1} /></group>
      <mesh position={[0, 1.88, 0]}>
        <sphereGeometry args={[0.4, 14, 10]} />
        <meshStandardMaterial color="#e1a47c" roughness={0.86} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.43, 1.9, 0]} rotation={[0, 0, -side * 0.86]}>
            <coneGeometry args={[0.13, 0.42, 6]} />
            <meshStandardMaterial color="#e1a47c" roughness={0.86} />
          </mesh>
          <Block position={[side * 0.13, 1.94, 0.366]} size={[0.06, 0.079, 0.032]} color="#2a242e" />
        </group>
      ))}
      <mesh position={[0, 2.15, 0]}>
        <cylinderGeometry args={[0.44, 0.46, 0.15, 12]} />
        <meshStandardMaterial color="#f0dfc9" roughness={0.94} />
      </mesh>
      <group position={[0.11, 2.52, 0]} rotation={[0, 0, -0.28]}>
        <mesh>
          <coneGeometry args={[0.44, 0.7, 12]} />
          <meshStandardMaterial color="#ba354b" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <sphereGeometry args={[0.13, 8, 6]} />
          <meshStandardMaterial color="#f0dfc9" roughness={0.94} />
        </mesh>
      </group>
      <Block position={[0, 1.58, 0.22]} size={[0.67, 0.19, 0.6]} color="#bc3b4e" />
    </group>
  )
}

function ElfLeg({ side }: Limb) {
  return (
    <>
      <Block position={[0, -0.28, 0]} size={[0.27, 0.52, 0.27]} color="#e0d7bd" />
      <Block position={[0, -0.33, 0]} size={[0.28, 0.11, 0.28]} color="#ad3e50" />
      <Block position={[side * 0.01, -0.65, 0.12]} size={[0.32, 0.24, 0.51]} color="#3f3648" />
    </>
  )
}

function ElfArm({ side }: Limb) {
  return (
    <group rotation={[0, 0, side * 0.15]}>
      <Block position={[0, -0.27, 0]} size={[0.24, 0.55, 0.25]} color="#287c5e" />
      <Block position={[0, -0.58, 0.025]} size={[0.23, 0.21, 0.24]} color="#a62f49" />
    </group>
  )
}
