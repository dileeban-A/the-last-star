import type { RailwayStation } from '@/game/world/railwayLayout'
import { useCallback, useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Object3D, Vector3, type Group, type InstancedMesh } from 'three'
import { StaticScenery } from '@/game/world/StaticScenery'
import { ElfPlayer } from '@/game/player/ElfPlayer'
import type { PlayerMovement } from '@/game/player/playerMovement'
import { Block } from '@/game/world/VillageBuildings'
import { railwayCoachName, railwayCurve, railwayEngineName, railwayGiftCarName, railwayLength, railwayState } from '@/game/world/railwayLayout'

const sections = 248
const gauge = 0.64
const smokeCount = 16

const wrap = (value: number) => ((value % 1) + 1) % 1

function offsetRail(progress: number, side: number, target: Vector3) {
  railwayCurve.getPointAt(progress, target)
  const direction = railwayCurve.getTangentAt(progress)
  return target.addScaledVector(new Vector3(-direction.z, 0, direction.x), side * gauge)
}

function RailwayTrack() {
  const rails = useRef<InstancedMesh>(null)
  const sleepers = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const rail = rails.current
    const ties = sleepers.current
    if (!rail || !ties) return

    const piece = new Object3D()
    for (let index = 0; index < sections; index++) {
      const progress = index / sections
      const next = (index + 1) / sections
      const point = railwayCurve.getPointAt(progress)
      const tangent = railwayCurve.getTangentAt(progress)
      piece.position.set(point.x, 0.075, point.z)
      piece.rotation.y = Math.atan2(tangent.x, tangent.z)
      piece.scale.set(1, 1, 1)
      piece.updateMatrix()
      ties.setMatrixAt(index, piece.matrix)

      for (const [railIndex, side] of [-1, 1].entries()) {
        const from = offsetRail(progress, side, new Vector3())
        const to = offsetRail(next, side, new Vector3())
        const segment = to.clone().sub(from)
        piece.position.set((from.x + to.x) / 2, 0.163, (from.z + to.z) / 2)
        piece.rotation.y = Math.atan2(segment.x, segment.z)
        piece.scale.z = segment.length() + 0.035
        piece.updateMatrix()
        rail.setMatrixAt(index * 2 + railIndex, piece.matrix)
      }
    }

    for (const mesh of [rail, ties]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }, [])

  return (
    <group name="Christmas railway tracks">
      <instancedMesh ref={sleepers} args={[undefined, undefined, sections]}>
        <boxGeometry args={[1.9, 0.14, 0.3]} />
        <meshStandardMaterial color="#624745" roughness={0.94} />
      </instancedMesh>
      <instancedMesh ref={rails} args={[undefined, undefined, sections * 2]}>
        <boxGeometry args={[0.1, 0.09, 1]} />
        <meshStandardMaterial color="#6f8297" metalness={0.53} roughness={0.42} />
      </instancedMesh>
    </group>
  )
}

function Wheelset({ axles, radius }: { axles: number[]; radius: number }) {
  return axles.flatMap((z) => [-gauge, gauge].map((x) => (
    <mesh key={x + ':' + z} position={[x, 0.2 + radius, z]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[radius, radius, 0.2, 10]} />
      <meshStandardMaterial color="#27313d" roughness={0.68} metalness={0.28} />
    </mesh>
  )))
}

function Engine() {
  return (
    <>
      <Wheelset axles={[-1.12, 0, 1.18]} radius={0.43} />
      <Block position={[0, 0.76, 0]} size={[1.85, 0.28, 3.85]} color="#a7343c" />
      <Block position={[0, 0.84, 1.95]} size={[1.78, 0.31, 0.28]} color="#d2a45c" />
      <mesh position={[0, 1.47, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.63, 0.63, 2.33, 14]} />
        <meshStandardMaterial color="#195c47" metalness={0.18} roughness={0.49} />
      </mesh>
      {[0.28, 1.48].map((z) => (
        <mesh key={z} position={[0, 1.47, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.648, 0.648, 0.11, 14]} />
          <meshStandardMaterial color="#d8b36c" metalness={0.47} roughness={0.44} />
        </mesh>
      ))}
      <Block position={[0, 1.61, -1.25]} size={[1.66, 1.46, 1.37]} color="#a7343c" />
      <Block position={[0, 2.42, -1.25]} size={[1.93, 0.22, 1.63]} color="#244641" />
      {[-0.84, 0.84].map((x) => (
        <Block key={x} position={[x, 1.87, -1.25]} size={[0.035, 0.53, 0.66]} color="#ffe393" glow />
      ))}
      <mesh position={[0, 2.32, 1.25]}>
        <cylinderGeometry args={[0.29, 0.2, 0.69, 10]} />
        <meshStandardMaterial color="#303c48" metalness={0.34} />
      </mesh>
      <mesh position={[0, 2.68, 1.25]}>
        <cylinderGeometry args={[0.34, 0.32, 0.13, 10]} />
        <meshStandardMaterial color="#d8b36c" metalness={0.38} />
      </mesh>
      <mesh position={[0, 1.63, 1.77]}>
        <sphereGeometry args={[0.24, 12, 8]} />
        <meshBasicMaterial color="#ffe393" />
      </mesh>
    </>
  )
}

function GiftCar({ red }: { red: boolean }) {
  return (
    <>
      <Wheelset axles={[-0.98, 0.98]} radius={0.34} />
      <Block position={[0, 0.67, 0]} size={[1.74, 0.25, 3.04]} color="#35404d" />
      <Block position={[0, 0.96, 0]} size={[1.7, 0.47, 2.78]} color={red ? '#a7343c' : '#195c47'} />
      {[-0.87, 0.87].map((x) => (
        <Block key={x} position={[x, 1.17, 0]} size={[0.09, 0.08, 2.85]} color="#d8b36c" />
      ))}
      {[-0.82, 0, 0.82].map((z, index) => {
        const height = index === 1 ? 0.64 : 0.46
        return (
          <group key={z} position={[index === 1 ? -0.2 : 0.17, 1.2, z]}>
            <Block position={[0, height / 2, 0]} size={[0.76, height, 0.72]} color={red ? '#29806c' : '#bb4960'} />
            <Block position={[0, height + 0.022, 0]} size={[0.15, 0.045, 0.74]} color="#f5d791" />
            <Block position={[0, height / 2, 0.367]} size={[0.15, height, 0.022]} color="#f5d791" />
          </group>
        )
      })}
    </>
  )
}

function PassengerCar() {
  return (
    <>
      <Wheelset axles={[-1, 1]} radius={0.34} />
      <Block position={[0, 0.71, 0]} size={[1.94, 0.24, 3.28]} color="#a7343c" />
      <Block position={[0, 0.91, -0.38]} size={[1.55, 0.25, 0.62]} color="#194f48" />
      <Block position={[0, 1.16, -0.69]} size={[1.55, 0.65, 0.16]} color="#194f48" />
      {[-0.84, 0.84].map((x) => (
        <Block key={x} position={[x, 1, 0]} size={[0.16, 0.38, 3.1]} color="#d8b36c" />
      ))}
    </>
  )
}

export function ChristmasRailway({ animate, riding, transform, onStopChange }: {
  animate: boolean
  riding: boolean
  transform: PlayerMovement
  onStopChange: (station: RailwayStation | null) => void
}) {
  const engine = useRef<Group>(null)
  const firstCar = useRef<Group>(null)
  const secondCar = useRef<Group>(null)
  const smoke = useRef<InstancedMesh>(null)
  const elapsed = useRef(0)
  const previousStop = useRef<RailwayStation | null>(null)
  const motion = useRef({ point: new Vector3(), tangent: new Vector3(), puff: new Object3D() })

  const updateTrain = useCallback((time: number) => {
    const { point, tangent, puff } = motion.current
    const { progress, station } = railwayState(time)
    if (station !== previousStop.current) {
      previousStop.current = station
      onStopChange(station)
    }

    for (const [index, car] of [engine.current, firstCar.current, secondCar.current].entries()) {
      if (!car) continue

      const position = wrap(progress - [0, 3.9, 7.2][index] / railwayLength)
      railwayCurve.getPointAt(position, point)
      railwayCurve.getTangentAt(position, tangent)
      car.position.set(point.x, 0, point.z)
      car.rotation.y = Math.atan2(tangent.x, tangent.z)
    }

    const plume = smoke.current
    if (!plume) return

    for (let index = 0; index < smokeCount; index++) {
      const age = (time + index * 2.25 / smokeCount) % 2.25
      const birth = wrap(railwayState(Math.max(0, time - age)).progress)
      railwayCurve.getPointAt(birth, point)
      railwayCurve.getTangentAt(birth, tangent)
      puff.position.set(point.x + 1.25 * tangent.x + age * 0.42,
        2.85 + age * 0.88, point.z + 1.25 * tangent.z + Math.sin(age * 2 + index) * age * 0.2)
      const size = (0.23 + age * 0.39) * Math.min(1, (2.25 - age) * 2.7)
      puff.scale.set(size, size * 0.82, size)
      puff.updateMatrix()
      plume.setMatrixAt(index, puff.matrix)
    }

    plume.instanceMatrix.needsUpdate = true
  }, [onStopChange])

  useLayoutEffect(() => updateTrain(elapsed.current), [updateTrain])

  useFrame((_, delta) => {
    if (!animate) return
    elapsed.current += Math.min(delta, 0.06)
    updateTrain(elapsed.current)
  }, -20)

  return (
    <>
      <RailwayTrack />
      <group name={railwayEngineName} ref={engine}><StaticScenery><Engine /></StaticScenery></group>
      <group name={railwayGiftCarName} ref={firstCar}><StaticScenery><GiftCar red /></StaticScenery></group>
      <group name={railwayCoachName} ref={secondCar}>
        <StaticScenery><PassengerCar /></StaticScenery>
        {riding && <group position={[0, 0.58, -0.24]} scale={0.8}>
          <ElfPlayer transform={transform} animate={false} onFootstep={() => {}} seated />
        </group>}
      </group>
      <instancedMesh ref={smoke} args={[undefined, undefined, smokeCount]} frustumCulled={false} name="Steam plume">
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#dce6ee" transparent opacity={0.23} depthWrite={false} />
      </instancedMesh>
    </>
  )
}
