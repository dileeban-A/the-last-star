import { useLayoutEffect, useRef } from 'react'
import { CuboidCollider } from '@react-three/rapier'
import { DoubleSide, type BufferGeometry } from 'three'
import { walkingTerrainGroups } from '@/game/physics/collisionGroups'
import { foothillRing } from '@/game/world/foothillLayout'

function point(index: number, offset: number, height: number): [number, number, number] {
  const { angle, radius } = foothillRing[index]
  return [Math.cos(angle) * (radius + offset), height, Math.sin(angle) * (radius + offset)]
}

const segments = foothillRing.map((hill, index) => {
  const next = (index + 1) % foothillRing.length
  const [x1, , z1] = point(index, 0, 0)
  const [x2, , z2] = point(next, 0, 0)
  const top = point(index, 0, hill.height)
  const nextTop = point(next, 0, foothillRing[next].height)
  const inside = point(index, -2.4, -0.04)
  const nextInside = point(next, -2.4, -0.04)
  const outside = point(index, 3.2, -0.04)
  const nextOutside = point(next, 3.2, -0.04)

  return {
    x: (x1 + x2) / 2,
    z: (z1 + z2) / 2,
    length: Math.hypot(x2 - x1, z2 - z1),
    angle: Math.atan2(x2 - x1, z2 - z1),
    vertices: [inside, nextInside, top, top, nextInside, nextTop,
      top, nextTop, outside, outside, nextTop, nextOutside].flat(),
  }
})

const vertices = new Float32Array(segments.flatMap((segment) => segment.vertices))

export function SnowyFoothills() {
  const geometry = useRef<BufferGeometry>(null)
  useLayoutEffect(() => geometry.current?.computeVertexNormals(), [])

  return (
    <group name="Snowy foothills">
      <mesh>
        <bufferGeometry ref={geometry}>
          <bufferAttribute attach="attributes-position" args={[vertices, 3]} />
        </bufferGeometry>
        <meshStandardMaterial color="#c5d8e8" roughness={0.98} side={DoubleSide} flatShading />
      </mesh>
      {segments.map(({ x, z, length, angle }) => (
        <CuboidCollider key={x + ':' + z} collisionGroups={walkingTerrainGroups}
          args={[1.14, 2.2, length / 2 + 0.28]} position={[x, 2.2, z]} rotation={[0, angle, 0]} />
      ))}
    </group>
  )
}
