import { useLayoutEffect, useRef } from 'react'
import { Object3D, type InstancedMesh } from 'three'

const clouds = [
  [-38, 17, -52, 9], [-10, 19, -66, 11], [22, 16, -59, 8],
  [49, 20, -43, 10], [-40, 15, -17, 7],
  [-63, 20, -35, 11], [4, 21, -80, 10], [58, 17, -17, 8],
  [59, 21, 24, 12], [-48, 19, 25, 10], [18, 17, 53, 9],
] as const

const lobes = [
  [-0.77, 0.03, 0.05, 0.42], [-0.29, 0.28, -0.11, 0.62],
  [0.22, 0.43, 0, 0.67], [0.68, 0.13, 0.05, 0.47],
] as const

export function WinterClouds() {
  const mesh = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const layer = mesh.current
    if (!layer) return

    const puff = new Object3D()
    clouds.forEach(([x, y, z, size], cloud) => {
      lobes.forEach(([dx, dy, dz, scale], lobe) => {
        puff.position.set(x + dx * size, y + dy * size * 0.49, z + dz * size)
        puff.scale.set(scale * size, scale * size * 0.25, scale * size * 0.52)
        puff.updateMatrix()
        layer.setMatrixAt(cloud * lobes.length + lobe, puff.matrix)
      })
    })
    layer.instanceMatrix.needsUpdate = true
    layer.computeBoundingSphere()
  }, [])

  return (
    <instancedMesh ref={mesh} name="Winter clouds" args={[undefined, undefined, clouds.length * lobes.length]}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshBasicMaterial color="#8a9fb7" transparent opacity={0.34} depthWrite={false} />
    </instancedMesh>
  )
}
