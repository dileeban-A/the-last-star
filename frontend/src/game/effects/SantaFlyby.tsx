import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, Vector3, type Group, type Points } from 'three'
import { santaFlightRoute, santaSleighName, santaWideLapSeconds } from '@/game/world/santaFlightRoute'
import { Block } from '@/game/world/VillageBuildings'

const red = '#bf2337'
const gold = '#f4bd58'
const fur = '#fff3dd'
const sparkleCount = 72
const closeRoute = new CatmullRomCurve3([
  new Vector3(-5, 4.8, 3),
  new Vector3(-6.5, 5.9, -3),
  new Vector3(0, 6.8, -8),
  new Vector3(6.5, 5.9, -3),
  new Vector3(5, 4.8, 3),
  new Vector3(0, 4.6, 6),
], true)

function Ornament({ position, size, color }: {
  position: [number, number, number]
  size: [number, number, number]
  color: string
}) {
  return (
    <mesh position={position} scale={size}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color={color} roughness={0.78} />
    </mesh>
  )
}

function Reindeer({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0.08, z]}>
      <Ornament position={[0, 0.45, 0]} size={[0.33, 0.4, 0.66]} color="#96542d" />
      <Block position={[0, 0.69, 0.36]} rotation={[0.48, 0, 0]} size={[0.32, 0.58, 0.26]} color="#96542d" />
      <Ornament position={[0, 1.03, 0.63]} size={[0.23, 0.24, 0.36]} color="#a96134" />
      <Ornament position={[0, 1.025, 0.95]} size={[0.13, 0.12, 0.11]} color="#602428" />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block position={[side * 0.19, 0.14, 0.42]} rotation={[0.62, 0, 0]} size={[0.13, 0.64, 0.13]} color="#744326" />
          <Block position={[side * 0.2, 0.11, -0.43]} rotation={[-0.6, 0, 0]} size={[0.13, 0.69, 0.13]} color="#744326" />
          <Block position={[side * 0.19, 1.38, 0.54]} rotation={[0.25, 0, -side * 0.38]} size={[0.08, 0.58, 0.08]} color="#c79c6a" />
          <Block position={[side * 0.32, 1.44, 0.63]} rotation={[-0.35, 0, -side * 0.62]} size={[0.07, 0.28, 0.08]} color="#c79c6a" />
        </group>
      ))}
    </group>
  )
}

export function SantaFlyby({ closeUp }: { closeUp: boolean }) {
  const sleigh = useRef<Group>(null)
  const trail = useRef<Points>(null)
  const elapsed = useRef(0)
  const progress = useRef(0)
  const wideBlend = useRef(closeUp ? 0 : 1)
  const [positions] = useState(() => new Float32Array(sparkleCount * 3))
  const [point] = useState(() => new Vector3())
  const [direction] = useState(() => new Vector3())
  const [wideSample] = useState(() => new Vector3())

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1)
    elapsed.current += step
    const flying = elapsed.current >= 2
    if (!sleigh.current || !trail.current) return

    sleigh.current.visible = flying
    trail.current.visible = flying
    if (!flying) return

    wideBlend.current = MathUtils.clamp(wideBlend.current + (closeUp ? -step : step) / 2.5, 0, 1)
    const blend = MathUtils.smoothstep(wideBlend.current, 0, 1)
    progress.current = (progress.current + step / MathUtils.lerp(12, santaWideLapSeconds, blend)) % 1
    const phase = progress.current
    closeRoute.getPointAt(phase, sleigh.current.position)
    sleigh.current.position.lerp(santaFlightRoute.getPointAt(phase, wideSample), blend)
    closeRoute.getTangentAt(phase, direction)
    direction.lerp(santaFlightRoute.getTangentAt(phase, wideSample), blend).normalize()
    sleigh.current.rotation.set(
      -Math.atan2(direction.y, Math.hypot(direction.x, direction.z)),
      Math.atan2(direction.x, direction.z),
      Math.sin(phase * Math.PI * 6) * 0.27,
      'YXZ',
    )

    const sparks = trail.current.geometry.getAttribute('position')
    for (let index = 0; index < sparkleCount; index++) {
      const age = index / sparkleCount
      const trailPhase = (1 + phase - 0.024 - age * 0.15) % 1
      closeRoute.getPointAt(trailPhase, point)
      point.lerp(santaFlightRoute.getPointAt(trailPhase, wideSample), blend)
      const angle = index * 2.39996 + elapsed.current * 2
      const spread = 0.15 + age * 0.84
      sparks.setXYZ(index, point.x + Math.cos(angle) * spread,
        point.y + Math.sin(angle) * spread - age * 0.65, point.z)
    }
    sparks.needsUpdate = true
  })

  return (
    <>
      <group ref={sleigh} visible={false} scale={1.35} name={santaSleighName}>
        <Block position={[0, 0.16, 0]} size={[1.3, 0.3, 2.15]} color={red} />
        <Block position={[0, 0.57, -0.96]} size={[1.4, 0.82, 0.22]} color={red} />
        <Block position={[0, 1, -0.96]} size={[1.43, 0.09, 0.25]} color={gold} />
        {[-0.63, 0.63].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Block position={[0, 0.45, -0.1]} size={[0.16, 0.53, 1.85]} color={red} />
            <Block position={[0, 0.73, -0.1]} size={[0.19, 0.08, 1.85]} color={gold} />
            <Block position={[0, -0.29, 0.02]} size={[0.09, 0.1, 2.36]} color={gold} glow />
            <Block position={[0, -0.09, 1.29]} rotation={[-0.8, 0, 0]} size={[0.09, 0.53, 0.09]} color={gold} />
            <Block position={[0, 0.3, 1.78]} rotation={[-1.44, 0, 0]} size={[0.038, 2.1, 0.04]} color={gold} />
          </group>
        ))}
        <Ornament position={[0, 0.49, -0.6]} size={[0.51, 0.44, 0.43]} color="#36825a" />
        <Ornament position={[0, 0.83, 0.18]} size={[0.48, 0.58, 0.39]} color={red} />
        <Block position={[0, 0.65, 0.49]} size={[0.68, 0.14, 0.16]} color="#38242b" />
        <Ornament position={[0, 1.47, 0.24]} size={[0.31, 0.32, 0.3]} color="#f2b090" />
        <Ornament position={[0, 1.29, 0.45]} size={[0.33, 0.29, 0.18]} color={fur} />
        <Ornament position={[0, 1.65, 0.23]} size={[0.35, 0.12, 0.33]} color={fur} />
        <mesh position={[0, 1.9, 0.17]} rotation={[0, 0, 0.39]}>
          <coneGeometry args={[0.33, 0.53, 10]} />
          <meshStandardMaterial color={red} />
        </mesh>
        <Ornament position={[-0.11, 2.15, 0.17]} size={[0.115, 0.115, 0.115]} color={fur} />
        <Block position={[0.42, 1.08, 0.47]} rotation={[0.8, 0, -0.42]} size={[0.24, 0.57, 0.24]} color={red} />
        <Ornament position={[0.54, 1.29, 0.66]} size={[0.13, 0.13, 0.13]} color={fur} />
        <Reindeer x={-0.65} z={3.05} />
        <Reindeer x={0.65} z={3.05} />
      </group>
      <points ref={trail} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffd981" size={0.22} transparent opacity={0.76} depthWrite={false} toneMapped={false} />
      </points>
    </>
  )
}
