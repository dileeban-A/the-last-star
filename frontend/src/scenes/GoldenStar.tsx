import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Shape, type Mesh } from 'three'

export function GoldenStar({ animate, position = [0, 0, -0.14] }: {
  animate: boolean
  position?: [number, number, number]
}) {
  const mesh = useRef<Mesh>(null)
  const shape = useMemo(() => {
    const star = new Shape()

    for (let point = 0; point < 10; point++) {
      const angle = Math.PI / 2 + point * Math.PI / 5
      const radius = point % 2 === 0 ? 1.25 : 0.57
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (point === 0) star.moveTo(x, y)
      else star.lineTo(x, y)
    }

    star.closePath()
    return star
  }, [])

  useFrame((_, delta) => {
    if (animate && mesh.current) mesh.current.rotation.y += Math.min(delta, 0.05) * 0.48
  })

  return (
    <mesh ref={mesh} position={position} rotation={[0.12, -0.28, 0.08]}>
      <extrudeGeometry args={[shape, { depth: 0.28, bevelSize: 0.075, bevelThickness: 0.065, bevelSegments: 3 }]} />
      <meshStandardMaterial color="#e7c779" metalness={0.42} roughness={0.32} />
    </mesh>
  )
}
