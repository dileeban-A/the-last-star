import { useLayoutEffect, useRef } from 'react'
import { ConvexHullCollider, CuboidCollider, CylinderCollider } from '@react-three/rapier'
import { Color, Object3D, type InstancedMesh } from 'three'
import { ChristmasRailway } from '@/game/world/ChristmasRailway'
import { clearsRailway, type RailwayStation } from '@/game/world/railwayLayout'
import { ChristmasStation, Snowmen } from '@/game/world/WinterLandmarks'
import type { PlayerMovement } from '@/game/player/playerMovement'
import { WinterClouds } from '@/game/world/WinterClouds'
import { SnowyFoothills } from '@/game/world/SnowyFoothills'
import { playerBounds } from '@/game/player/playerMovement'
import { VillageSnow } from '@/game/world/VillageSnow'
import { StaticScenery } from '@/game/world/StaticScenery'
import { StarCelebration } from '@/game/effects/StarCelebration'
import { SantaFlyby } from '@/game/effects/SantaFlyby'
import { villageSquareRadius } from '@/game/world/villageLayout'
import { BellTower, Block, ClockTower, Cottage, VillageChurch } from '@/game/world/VillageBuildings'

const cottages = [
  { position: [-9, 0, -8], angle: 0.34, scale: 1.01, siding: '#855747' },
  { position: [-7, 0, -17], angle: 0.2, scale: 0.92, siding: '#43636b' },
  { position: [7, 0, -17], angle: -0.24, scale: 0.91, siding: '#855747' },
  { position: [10, 0, -9], angle: -0.3, scale: 1.12, siding: '#7d3c47', workshop: true },
  { position: [15, 0, -4], angle: -0.64, scale: 0.88, siding: '#496461' },
  { position: [-8, 0, 5], angle: 1.04, scale: 0.9, siding: '#61526d' },
  { position: [12, 0, -19], angle: -0.18, scale: 0.86, siding: '#6f4c60' },
  { position: [18.2, 0, 4.6], angle: -0.55, scale: 0.86, siding: '#6d6650' },
  { position: [8, 0, 7], angle: -0.8, scale: 0.92, siding: '#6f5547' },
] satisfies Parameters<typeof Cottage>[0][]

const villagePines = [
  [-23, -13, 1.3], [-20, -17, 1], [-17, -20, 1.1], [-12, -24, 1.3],
  [-8, -23, 0.8], [-3, -25, 1.2], [5, -24, 1.1], [9, -23, 0.86],
  [14, -25, 1.25], [18, -19, 1.15], [22, -16, 0.9], [23, -9, 1.1],
  [-22, -5, 1.05], [-23, 3, 1.19], [-19, 9, 0.86], [-15, 16, 1.27],
  [19, 17, 1.02], [23, 11, 1.22], [23, 2, 0.95],
  [-27, 8, 1.22], [-24, 14, 1], [-22, 19, 0.83], [-17, 22, 0.94],
  [25, 18, 0.9], [28, 10, 1.28], [29, -2, 1.2], [25, -22, 1.14],
  [-30, -13, 1.2], [-28, -20, 1.08], [-22, -26, 0.87], [-15, -30, 1.15],
  [-9, -34, 0.98], [2, -34, 1.3], [11, -32, 1.25], [20, -28, 1.1],
  [-20, 2, 0.92], [-17, 14, 0.88], [19, 2, 0.95], [16, -17, 1.2],
  [12, 16, 0.95], [-11, 17, 0.9], [7, 18, 1.02],
] as const

function forestNoise(column: number, row: number, seed: number) {
  const value = Math.sin(column * 127.1 + row * 311.7 + seed * 74.7) * 43758.5453
  return value - Math.floor(value)
}

const clearsNorthStation = (x: number, z: number) => Math.abs(x) > 9 || z > -28 || z < -38

const forest: [number, number, number][] = villagePines
  .filter(([x, z]) => clearsRailway(x, z) && clearsNorthStation(x, z))
  .map(([x, z, scale]) => [x, z, scale])

for (let row = -14; row <= 9; row++) {
  for (let column = -15; column <= 15; column++) {
    const x = column * 3.7 + (forestNoise(column, row, 1) - 0.5) * 2.1
    const z = row * 3.7 + (forestNoise(column, row, 2) - 0.5) * 2.1
    const villageArea = Math.abs(x) < 22.5 && z > -22.5 && z < 20
    if (!clearsNorthStation(x, z) || villageArea || (Math.abs(x) < 9 && z > 15 && z < 24) || !clearsRailway(x, z)) continue
    if (forestNoise(column, row, 3) < 0.16 || villagePines.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 2.35)) continue

    forest.push([x, z, 0.72 + forestNoise(column, row, 4) * 0.85])
  }
}

const pineColors = ['#173a44', '#173e3d', '#21494b', '#183445'].map((color) => new Color(color))
const snowColors = ['#c7dceb', '#b9cedf', '#d2e1ee'].map((color) => new Color(color))

const collidablePines = forest.filter(([x, z]) =>
  x >= playerBounds.minX - 1 && x <= playerBounds.maxX + 1 &&
  z >= playerBounds.minZ - 1 && z <= playerBounds.maxZ + 1,
)

const mountainPerimeter = Array.from({ length: 24 }, (_, index) => {
  const angle = index / 24 * Math.PI * 2
  const distance = 95 + Math.sin(index * 3.8) * 5
  return [Math.cos(angle) * distance, Math.sin(angle) * distance,
    23 + (index % 4) * 2, 32 + (index * 13 % 18)] as const
})

const ridges = [
  [-52, -71, 30, 17], [-29, -81, 22, 24], [-6, -87, 29, 28],
  [16, -82, 26, 22], [41, -74, 25, 27], [66, -66, 25, 20],
  [-84, -45, 32, 40], [-105, -19, 40, 48], [-86, 3, 24, 27],
  [-72, 27, 22, 25], [-108, 48, 40, 38], [-91, 66, 31, 30],
  [87, -37, 32, 41], [111, -12, 34, 47], [87, 11, 25, 28],
  [74, 36, 25, 30], [111, 49, 39, 41], [92, 71, 28, 31],
] as const

const iceCollider = new Float32Array(Array.from({ length: 44 }, (_, point) => {
  const angle = point * Math.PI / 11
  return [Math.cos(angle) * 4.74, point < 22 ? 0.005 : 0.165, Math.sin(angle) * 3.4]
}).flat())

const lamps = [
  [-2.8, 8], [2.8, 8], [-4.6, -4.8], [4.6, -4.8], [-9, 12],
  [-12, 10], [-15, 6], [-19, -4], [13, -6], [12, 9], [18, 8], [3, -13],
] as const

const trails = [
  { x: 0, z: 12, width: 3.4, length: 14, angle: 0 },
  { x: 0, z: -11, width: 3.2, length: 12, angle: 0 },
  { x: -9, z: -2.7, width: 2.6, length: 11, angle: 1.35 },
  { x: 9, z: -2, width: 2.6, length: 11, angle: 1.82 },
  { x: -8.3, z: 10.2, width: 2.4, length: 14, angle: 1.98 },
  { x: 9.1, z: 8.3, width: 2.5, length: 14, angle: 1.42 },
] as const

function PineForest() {
  const needles = useRef<InstancedMesh>(null)
  const snow = useRef<InstancedMesh>(null)
  const count = forest.length * 3

  useLayoutEffect(() => {
    const greenMesh = needles.current
    const snowMesh = snow.current
    if (!greenMesh || !snowMesh) return

    const treeTier = new Object3D()

    forest.forEach(([x, z, scale], index) => {
      treeTier.rotation.y = x * 0.24
      for (let tier = 0; tier < 3; tier++) {
        const instance = index * 3 + tier
        const y = (1.1 + tier * 0.85) * scale
        const radius = (1.12 - tier * 0.23) * scale

        treeTier.position.set(x, y, z)
        treeTier.scale.set(radius, 2.15 * scale, radius)
        treeTier.updateMatrix()
        greenMesh.setMatrixAt(instance, treeTier.matrix)
        greenMesh.setColorAt(instance, pineColors[index % pineColors.length])

        const snowRadius = (0.77 - tier * 0.16) * scale
        treeTier.position.y = y + 0.45 * scale
        treeTier.scale.set(snowRadius, 1.37 * scale, snowRadius)
        treeTier.updateMatrix()
        snowMesh.setMatrixAt(instance, treeTier.matrix)
        snowMesh.setColorAt(instance, snowColors[index % snowColors.length])
      }
    })

    greenMesh.instanceMatrix.needsUpdate = true
    snowMesh.instanceMatrix.needsUpdate = true
    if (greenMesh.instanceColor) greenMesh.instanceColor.needsUpdate = true
    if (snowMesh.instanceColor) snowMesh.instanceColor.needsUpdate = true
    greenMesh.computeBoundingSphere()
    snowMesh.computeBoundingSphere()
  }, [])

  return (
    <>
      <instancedMesh ref={needles} args={[undefined, undefined, count]}>
        <coneGeometry args={[1, 1, 7]} />
        <meshStandardMaterial roughness={0.97} />
      </instancedMesh>
      <instancedMesh ref={snow} args={[undefined, undefined, count]}>
        <coneGeometry args={[1, 1, 7]} />
        <meshStandardMaterial roughness={0.89} />
      </instancedMesh>
    </>
  )
}

function Lantern({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <CuboidCollider args={[0.1, 0.83, 0.1]} position={[0, 0.83, 0]} />
      <Block position={[0, 0.81, 0]} size={[0.14, 1.62, 0.14]} color="#28374a" />
      <Block position={[0, 1.73, 0]} size={[0.34, 0.38, 0.34]} color="#ffc46f" glow />
      <Block position={[0, 1.97, 0]} size={[0.46, 0.12, 0.46]} color="#4d3a3e" />
    </group>
  )
}

function VillageSquare({ animate, restored, cinematic }: { animate: boolean; restored: boolean; cinematic: boolean }) {
  return (
    <>
      <CylinderCollider args={[0.12, villageSquareRadius]} position={[0, 0.025, 0]} />
      <CylinderCollider args={[0.19, 2.47]} position={[0, 0.32, 0]} />
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[6, 6.15, 0.24, 20]} />
        <meshStandardMaterial color="#8299ac" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[2.15, 2.48, 0.36, 12]} />
        <meshStandardMaterial color="#46596e" roughness={0.73} />
      </mesh>
      <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.46, 1.54, 40]} />
        <meshBasicMaterial color="#e5b765" />
      </mesh>
      {restored && <StarCelebration key={String(cinematic)} cinematic={cinematic} animate={animate} />}
    </>
  )
}

function FrozenPond() {
  return (
    <group position={[-16, 0, -8]}>
      <ConvexHullCollider args={[iceCollider]} />
      <CuboidCollider args={[0.095, 1, 0.095]} position={[-1.7, 1, -2.1]} />
      <CuboidCollider args={[0.095, 1, 0.095]} position={[1.7, 1, -2.1]} />
      <mesh position={[0, 0.06, 0]} scale={[1.2, 1, 0.86]}>
        <cylinderGeometry args={[3.95, 4.2, 0.13, 22]} />
        <meshStandardMaterial color="#d4e6ef" roughness={0.89} />
      </mesh>
      <mesh position={[0, 0.13, 0]} scale={[1.2, 1, 0.86]}>
        <cylinderGeometry args={[3.65, 3.65, 0.07, 22]} />
        <meshStandardMaterial color="#5cabc7" roughness={0.23} metalness={0.26} />
      </mesh>
      <Block position={[-1.7, 1, -2.1]} size={[0.19, 2, 0.19]} color="#415365" />
      <Block position={[1.7, 1, -2.1]} size={[0.19, 2, 0.19]} color="#415365" />
      <Block position={[0, 2, -2.1]} size={[3.6, 0.19, 0.25]} color="#7795ab" />
      {[-1, -0.5, 0, 0.5, 1].map((x) => (
        <mesh key={x} position={[x, 1.43 + Math.abs(x) * 0.2, -2.1]}>
          <cylinderGeometry args={[0.11, 0.14, 0.7 - Math.abs(x) * 0.35, 6]} />
          <meshStandardMaterial color="#f0cc81" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}

function SleighStation() {
  return (
    <group position={[15, 0, 9]} rotation={[0, -0.3, 0]}>
      <CuboidCollider args={[2.3, 0.12, 1.25]} position={[0, 0.2, 0]} />
      <CuboidCollider args={[0.78, 0.55, 1.25]} position={[0, 0.77, 0.3]} />
      <Block position={[0, 0.2, 0]} size={[4.6, 0.24, 2.5]} color="#758a9e" />
      <Block position={[0, 0.69, 0.32]} size={[1.56, 0.26, 2.25]} color="#9d4146" />
      <Block position={[0, 1.17, -0.6]} rotation={[-0.22, 0, 0]} size={[1.57, 0.8, 0.2]} color="#b95054" />
      {[-0.64, 0.64].map((x) => (
        <group key={x}>
          <Block position={[x, 0.45, 0.21]} size={[0.16, 0.12, 2.9]} color="#dfaf64" />
          <Block position={[x, 0.59, 1.66]} rotation={[0.56, 0, 0]} size={[0.16, 0.12, 0.4]} color="#dfaf64" />
        </group>
      ))}
      <Block position={[-1.64, 0.65, -0.47]} size={[0.62, 0.64, 0.61]} color="#3f726e" />
      <Block position={[-1.64, 0.99, -0.47]} size={[0.12, 0.045, 0.63]} color="#efcf80" />
    </group>
  )
}

export function ChristmasVillage({ animate, restored, cinematic, overview, trainRunning, riding, transform, onStopChange }: {
  animate: boolean
  restored: boolean
  cinematic: boolean
  overview: boolean
  trainRunning: boolean
  riding: boolean
  transform: PlayerMovement
  onStopChange: (station: RailwayStation | null) => void
}) {
  return (
    <>
      <color attach="background" args={['#102941']} />
      <fog attach="fog" args={['#102941', overview ? 120 : 65, overview ? 255 : 145]} />
      <hemisphereLight args={[restored ? '#ffe0aa' : '#dbeeff', '#34435a', restored ? 2.4 : 2.05]} />
      <directionalLight position={[-10, 18, 10]} color="#c9e1ff" intensity={2.3} />
      <pointLight position={[0, 3, 1.7]} color="#ffc97a" intensity={restored ? 123 : 28} distance={restored ? 25 : 13} />

      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[560, 560]} />
        <meshStandardMaterial color="#8eaabf" roughness={0.98} />
      </mesh>
      <WinterClouds />
      <SnowyFoothills />
      <VillageSnow animate={animate} />
      <PineForest />
      <ChristmasRailway animate={trainRunning} riding={riding} transform={transform} onStopChange={onStopChange} />
      {collidablePines.map(([x, z, scale]) => (
        <CylinderCollider key={x + ':' + z} args={[scale, 0.48 * scale]} position={[x, scale, z]} />
      ))}
      <StaticScenery>
        {[...ridges, ...mountainPerimeter].map(([x, z, radius, height]) => (
          <group key={x + ":" + z} name="Snowy ridge" position={[x, -1.5, z]} rotation={[0, x * 0.05, 0]}>
            <mesh position={[0, height / 2, 0]}>
              <coneGeometry args={[radius, height, 5]} />
              <meshStandardMaterial color="#526e87" roughness={1} flatShading />
            </mesh>
            <mesh position={[0, height * 0.79 + 0.14, 0]}>
              <coneGeometry args={[radius * 0.425, height * 0.42, 5]} />
              <meshStandardMaterial color="#d7e7f4" roughness={1} flatShading />
            </mesh>
          </group>
        ))}
        {trails.map(({ x, z, width, length, angle }) => (
          <Block key={x + ':' + z} position={[x, 0.015, z]} rotation={[0, angle, 0]} size={[width, 0.04, length]} color="#708b9e" />
        ))}
        {lamps.map(([x, z]) => <Lantern key={x + ':' + z} x={x} z={z} />)}
        {cottages.map((cottage) => <Cottage key={cottage.position[0]} {...cottage} />)}
        <ChristmasStation />
        <ChristmasStation north />
        <Snowmen />
        <BellTower />
        <ClockTower />
        <VillageChurch />
        <FrozenPond />
        <SleighStation />
      </StaticScenery>
      <VillageSquare animate={animate} restored={restored} cinematic={cinematic} />
      {restored && animate && (cinematic || overview) && <SantaFlyby closeUp={cinematic} />}
    </>
  )
}
