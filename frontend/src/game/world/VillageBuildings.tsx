import type { ComponentProps } from 'react'
import { CuboidCollider } from '@react-three/rapier'

type BlockProps = Pick<ComponentProps<'mesh'>, 'position' | 'rotation'> & {
  size: [number, number, number]
  color: string
  glow?: boolean
}

export function Block({ position, rotation, size, color, glow }: BlockProps) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.82} emissive={glow ? color : undefined} emissiveIntensity={glow ? 0.55 : 0} />
    </mesh>
  )
}

function Roof({ width, depth, height, color }: { width: number; depth: number; height: number; color: string }) {
  // Two sloped panels meet above the wall center; the snow sits just above each panel.
  const angle = 0.6
  const rafter = width / (2 * Math.cos(angle))
  const centerY = height + Math.sin(angle) * rafter / 2

  return (
    <>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * width / 4, centerY, 0]} rotation={[0, 0, -side * angle]}>
          <Block size={[rafter + 0.08, 0.27, depth]} color={color} />
          <Block position={[0, 0.17, 0]} size={[rafter + 0.06, 0.15, depth + 0.04]} color="#deebf5" />
        </group>
      ))}
    </>
  )
}

function Window({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <group position={[x, y, z]}>
      <Block size={[0.65, 0.83, 0.14]} color="#38282b" />
      <Block position={[0, 0, 0.085]} size={[0.49, 0.65, 0.04]} color="#ffc974" glow />
      <Block position={[0, 0, 0.115]} size={[0.06, 0.66, 0.025]} color="#6e4535" />
      <Block position={[0, 0, 0.115]} size={[0.49, 0.055, 0.025]} color="#6e4535" />
    </group>
  )
}

export function Cottage({ position, angle = 0, scale = 1, siding = '#7b493a', workshop = false }: {
  position: [number, number, number]
  angle?: number
  scale?: number
  siding?: string
  workshop?: boolean
}) {
  const width = workshop ? 6 : 4
  const face = 1.68

  return (
    <group position={position} rotation={[0, angle, 0]} scale={scale}>
      <CuboidCollider args={[(width + 0.3) / 2, 1.2, 1.83]} position={[0, 1.2, 0]} />
      <CuboidCollider args={[(width + 0.4) / 2, 0.32, 1.94]} position={[0, 2.45, 0]} />
      <Block position={[0, 0.13, 0]} size={[width + 0.3, 0.26, 3.55]} color="#36495c" />
      <Block position={[0, 1.2, 0]} size={[width, 2.4, 3.3]} color={siding} />
      <Block position={[0, 1.32, face]} size={[0.75, 1.85, 0.16]} color="#51352f" />
      <Block position={[0, 1.08, face + 0.105]} size={[0.57, 1.42, 0.05]} color="#263447" />
      <Window x={-width * 0.31} y={1.43} z={face} />
      <Window x={width * 0.31} y={1.43} z={face} />
      <Block position={[0, 2.26, face]} size={[width + 0.08, 0.19, 0.14]} color="#493437" />
      <Block position={[width * 0.22, 3.05, -0.58]} size={[0.52, 1.5, 0.58]} color="#63434c" />
      <Roof width={width + 0.65} depth={3.95} height={2.28} color="#313c54" />
      {workshop && <Block position={[0, 2.3, face + 0.36]} size={[1.7, 0.25, 0.7]} color="#893f43" />}
    </group>
  )
}

export function BellTower() {
  return (
    <group position={[0, 0, -17]} name="Village bell tower">
      <CuboidCollider args={[2.4, 0.2, 2.25]} position={[0, 0.2, 0]} />
      <CuboidCollider args={[2.04, 2.5, 1.95]} position={[0, 2.5, 0]} />
      <Block position={[0, 0.2, 0]} size={[4.8, 0.4, 4.5]} color="#557082" />
      <Block position={[0, 2.5, 0]} size={[4.05, 5, 3.8]} color="#62778b" />
      <Block position={[0, 4.2, 0]} size={[4.3, 0.24, 4.03]} color="#9eb2c7" />
      <Block position={[0, 5.02, 0]} size={[4.5, 0.18, 4.22]} color="#d8e8f3" />
      <Block position={[0, 1.12, 1.94]} size={[1.18, 2.24, 0.1]} color="#283346" />
      <Window x={-1.17} y={2.9} z={1.93} />
      <Window x={1.17} y={2.9} z={1.93} />
      {[-1.46, 1.46].flatMap((x) => [-1.38, 1.38].map((z) => (
        <Block key={`${x}:${z}`} position={[x, 6, z]} size={[0.35, 2, 0.35]} color="#52647c" />
      )))}
      <mesh position={[0, 5.9, 0]}>
        <cylinderGeometry args={[0.35, 0.75, 0.95, 12]} />
        <meshStandardMaterial color="#e9ad58" metalness={0.42} roughness={0.35} />
      </mesh>
      <mesh position={[0, 8.38, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.05, 3.2, 4]} />
        <meshStandardMaterial color="#becfe3" roughness={0.8} />
      </mesh>
    </group>
  )
}

export function VillageChurch() {
  return (
    <group position={[-14, 0, -17]} rotation={[0, 0.14, 0]} name="Christmas church">
      <CuboidCollider position={[0, 1.65, 0]} args={[2.65, 1.65, 3.55]} />
      <Block position={[0, 0.16, 0]} size={[5.55, 0.32, 7.35]} color="#536b81" />
      <Block position={[0, 1.65, 0]} size={[5.2, 3.3, 7.05]} color="#91a2b6" />
      <Roof width={5.75} depth={7.52} height={3.22} color="#395066" />
      <Block position={[0, 2.7, -2.2]} size={[2.42, 5.4, 2.6]} color="#71869c" />
      <Block position={[0, 5.39, -2.2]} size={[2.67, 0.18, 2.82]} color="#e3eef7" />
      <mesh position={[0, 6.8, -2.2]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.89, 2.7, 4]} />
        <meshStandardMaterial color="#3c576e" />
      </mesh>
      <Block position={[0, 8.42, -2.2]} size={[0.12, 0.79, 0.12]} color="#dfb56b" />
      <Block position={[0, 8.51, -2.2]} size={[0.48, 0.11, 0.12]} color="#dfb56b" />
      <Block position={[0, 1.07, 3.58]} size={[1.04, 2.13, 0.19]} color="#463f50" />
      {[-1.59, 1.59].map((x) => <Window key={x} x={x} y={1.97} z={3.57} />)}
      <group position={[0, 2.73, 3.6]}>
        <mesh><circleGeometry args={[0.59, 20]} /><meshStandardMaterial color="#40526b" /></mesh>
        <mesh position={[0, 0, 0.016]}>
          <circleGeometry args={[0.48, 20]} /><meshStandardMaterial color="#f0c583" emissive="#cf8743" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </group>
  )
}

export function ClockTower() {
  return (
    <group position={[5.1, 0, -10.4]} name="Village clock tower">
      <CuboidCollider position={[0, 3.35, 0]} args={[1.46, 3.35, 1.43]} />
      <Block position={[0, 0.26, 0]} size={[3.14, 0.52, 3.08]} color="#526277" />
      <Block position={[0, 3.31, 0]} size={[2.65, 6.58, 2.65]} color="#8a6f65" />
      <Block position={[0, 0.99, 1.344]} size={[0.75, 1.6, 0.105]} color="#3b3e4d" />
      <Window x={0} y={3.35} z={1.34} />
      <Block position={[0, 4.82, 0]} size={[2.83, 0.18, 2.84]} color="#cbdceb" />
      <Block position={[0, 6.63, 0]} size={[2.96, 0.19, 2.97]} color="#dceaf4" />
      <Block position={[0, 5.74, 1.31]} size={[2.42, 2.15, 0.24]} color="#4a596b" />
      <group position={[0, 5.76, 1.475]}>
        <mesh><circleGeometry args={[0.95, 32]} /><meshStandardMaterial color="#deb86c" /></mesh>
        <mesh position={[0, 0, 0.012]}>
          <circleGeometry args={[0.82, 32]} /><meshStandardMaterial color="#fae5ad" emissive="#dba756" emissiveIntensity={0.22} />
        </mesh>
        {Array.from({ length: 12 }, (_, index) => {
          const angle = index * Math.PI / 6
          return <Block key={index} position={[Math.sin(angle) * 0.68, Math.cos(angle) * 0.68, 0.033]}
            rotation={[0, 0, -angle]} size={[0.045, index % 3 === 0 ? 0.15 : 0.085, 0.024]} color="#344254" />
        })}
        <group rotation={[0, 0, -0.61]}><Block position={[0, 0.3, 0.045]} size={[0.059, 0.6, 0.03]} color="#263447" /></group>
        <group rotation={[0, 0, 0.98]}><Block position={[0, 0.19, 0.055]} size={[0.075, 0.38, 0.03]} color="#263447" /></group>
      </group>
      <mesh position={[0, 7.63, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.12, 2.1, 4]} />
        <meshStandardMaterial color="#446477" />
      </mesh>
      <mesh position={[0, 8.26, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.98, 0.95, 4]} />
        <meshStandardMaterial color="#dceaf4" />
      </mesh>
    </group>
  )
}
