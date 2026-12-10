import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MathUtils, type Group, type Points } from 'three'
import { GoldenStar } from '@/scenes/GoldenStar'

const fragmentColors = ['#ff9f6a', '#7ee6ff', '#ffdb75', '#83eac6', '#c5acff']
const burstOrigins = [[-7, 8, -7], [7, 10, -8], [0, 12, -12]]
const sparkCount = 96
const snowCount = 72
const sparkColors = new Float32Array(Array.from({ length: sparkCount }, (_, index) => {
  const color = new Color(fragmentColors[Math.floor(index / 8) % fragmentColors.length])
  return [color.r, color.g, color.b]
}).flat())


export function StarCelebration({ cinematic, animate }: { cinematic: boolean; animate: boolean }) {
  const star = useRef<Group>(null)
  const shards = useRef<Group>(null)
  const sparks = useRef<Points>(null)
  const snow = useRef<Points>(null)
  const elapsed = useRef(0)
  const [positions] = useState(() => new Float32Array(sparkCount * 3))
  const [snowPositions] = useState(() => new Float32Array(snowCount * 3))

  useFrame((_, delta) => {
    if (!cinematic || !animate) return
    elapsed.current += Math.min(delta, 0.1)
    const time = elapsed.current
    const converge = MathUtils.smoothstep(time, 0.12, 1.7)

    if (shards.current) {
      shards.current.visible = converge < 1
      shards.current.children.forEach((shard, index) => {
        const angle = index * Math.PI * 2 / fragmentColors.length + time * 1.5
        const radius = 4.3 * (1 - converge)
        shard.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.42 + 1 - converge, Math.sin(angle) * radius * 0.45)
        shard.rotation.y = time * 2 + index
        shard.scale.setScalar(1 - converge * 0.35)
      })
    }

    if (star.current) {
      star.current.visible = time >= 1.56
      star.current.scale.setScalar(1.34 * MathUtils.smoothstep(time, 1.56, 2.35))
    }

    const flakes = snow.current?.geometry.getAttribute('position')
    if (flakes) {
      for (let index = 0; index < snowCount; index++) {
        const x = (index * 37 % 71) * 0.54 - 19
        const y = 16 - (index * 13 % 71 * 0.225 + time * (0.36 + (index % 5) * 0.095)) % 16
        const z = (index * 19 % 67) * 0.45 - 22
        flakes.setXYZ(index, x + Math.sin(time * 1.1 + index) * 0.36, y, z)
      }
      flakes.needsUpdate = true
    }

    const points = sparks.current
    if (!points) return
    const data = points.geometry.getAttribute('position')

    for (let index = 0; index < sparkCount; index++) {
      const burst = Math.floor(index / 32)
      const life = time - (1.78 + burst * 0.49)
      if (life < 0 || life > 2.6) {
        data.setXYZ(index, 0, -100, 0)
        continue
      }

      const [x, y, z] = burstOrigins[burst]
      const angle = index * 2.39996
      const rise = ((index * 7) % 13 - 6) / 6
      const speed = 2.05 + (index % 5) * 0.32
      data.setXYZ(index, x + Math.cos(angle) * speed * life,
        y + rise * speed * life - life * life * 0.73, z + Math.sin(angle) * speed * life)
    }
    data.needsUpdate = true
  })

  return (
    <>
      <group ref={star} position={[0, 3.1, 0]} scale={1.34} visible={!cinematic}>
        <GoldenStar position={[0, 0, 0]} animate={animate} />
      </group>
      {cinematic && (
        <>
          <group ref={shards} position={[0, 3.1, 0]}>
            {fragmentColors.map((color) => (
              <mesh key={color} scale={[0.7, 1.4, 0.7]}>
                <octahedronGeometry args={[0.48]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.3} roughness={0.3} />
              </mesh>
            ))}
          </group>
          <points ref={snow} frustumCulled={false}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[snowPositions, 3]} />
            </bufferGeometry>
            <pointsMaterial size={0.075} color="#eaf4ff" transparent opacity={0.68} depthWrite={false} />
          </points>
          <points ref={sparks} frustumCulled={false}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[positions, 3]} />
              <bufferAttribute attach="attributes-color" args={[sparkColors, 3]} />
            </bufferGeometry>
            <pointsMaterial size={0.17} vertexColors toneMapped={false} />
          </points>
        </>
      )}
    </>
  )
}
