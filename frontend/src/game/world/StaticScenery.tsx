import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Mesh, MeshStandardMaterial, type Group } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function StaticScenery({ children }: { children: ReactNode }) {
  const root = useRef<Group>(null)

  useLayoutEffect(() => {
    const group = root.current
    if (!group) return

    group.updateWorldMatrix(true, true)
    const local = group.matrixWorld.clone().invert()
    const buckets = new Map<string, Mesh[]>()

    group.traverse((object) => {
      if (!(object instanceof Mesh) || !object.visible || !(object.material instanceof MeshStandardMaterial)) return

      const material = object.material
      if (material.transparent || material.map || material.normalMap || object.castShadow || object.receiveShadow) return

      // Include the geometry layout so, for example, indexed and non-indexed meshes remain separate.
      const layout = Object.keys(object.geometry.attributes).sort().join(',')
      const materialShape = { ...material.toJSON(), uuid: '' }
      const key = `${object.geometry.index !== null}:${layout}:${JSON.stringify(materialShape)}`
      const bucket = buckets.get(key)
      if (bucket) bucket.push(object)
      else buckets.set(key, [object])
    })

    const batches: { mesh: Mesh; sources: Mesh[] }[] = []

    for (const sources of buckets.values()) {
      if (sources.length < 2) continue

      const geometries = sources.map((source) =>
        source.geometry.clone().applyMatrix4(local.clone().multiply(source.matrixWorld)),
      )
      const geometry = mergeGeometries(geometries)
      geometries.forEach((item) => item.dispose())
      if (!geometry) continue

      const mesh = new Mesh(geometry, sources[0].material)
      group.add(mesh)
      sources.forEach((source) => { source.visible = false })
      batches.push({ mesh, sources })
    }

    return () => {
      for (const { mesh, sources } of batches) {
        group.remove(mesh)
        mesh.geometry.dispose()
        sources.forEach((source) => { source.visible = true })
      }
    }
  }, [])

  return <group ref={root}>{children}</group>
}
