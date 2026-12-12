import { CuboidCollider } from '@react-three/rapier'
import { Block } from '@/game/world/VillageBuildings'

export function ChristmasStation({ north = false }: { north?: boolean }) {
  return (
    <group name={north ? "North Forest Station" : "Christmas Station"}
      position={[0, 0, north ? -14 : 0]} rotation={[0, north ? Math.PI : 0, 0]}>
      <Block position={[0, 0.15, 20.45]} size={[15.8, 0.3, 3.25]} color="#557184" />
      <Block position={[0, 0.32, 21.97]} size={[15.9, 0.12, 0.22]} color="#efbf6e" />
      <Block position={[-5.5, 1.3, 20.4]} size={[3.7, 2.35, 2.1]} color="#92504a" />
      <Block position={[-5.5, 2.55, 20.4]} size={[4.1, 0.3, 2.45]} color="#32645e" />
      <Block position={[-5.5, 2.79, 20.4]} size={[4.18, 0.18, 2.52]} color="#dfecf3" />
      <Block position={[-5.5, 1.4, 19.31]} size={[1.3, 1.12, 0.1]} color="#ffc778" glow />
      <Block position={[-5.5, 1.4, 19.24]} size={[0.075, 1.15, 0.1]} color="#50382d" />
      {[-2.5, 3.4, 6.6].map((x) => (
        <group key={x} position={[x, 0, 20.5]}>
          <Block position={[0, 1.52, 0]} size={[0.18, 2.56, 0.18]} color="#4f3b3a" />
          <Block position={[0, 2.78, 0]} size={[0.34, 0.36, 0.34]} color="#ffe09a" glow />
          <Block position={[0, 3.03, 0]} size={[0.46, 0.13, 0.46]} color="#9e4448" />
        </group>
      ))}
      <Block position={[2.0, 2.99, 20.45]} size={[9.2, 0.18, 2]} color="#285450" />
      <Block position={[2.0, 3.12, 20.45]} size={[9.32, 0.12, 2.1]} color="#d4e5ef" />
      <Block position={[1.4, 2.46, 19.48]} size={[2.25, 0.52, 0.13]} color="#a5424b" />
      <Block position={[1.4, 2.46, 19.4]} size={[1.64, 0.09, 0.05]} color="#f4d087" glow />
      <mesh position={[0, 0.047, 16.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.64, 0.73, 24]} />
        <meshBasicMaterial color="#d7b66d" />
      </mesh>
    </group>
  )
}

const snowmen = [
  [-4.2, 10.2, 0.9, '#ae3f53'], [4.7, 12.2, 1.06, '#357965'],
  [-12.8, 4.2, 0.92, '#bc704e'], [8.8, -4.3, 0.95, '#854c78'],
  [15.7, 15, 0.78, '#467cab'], [-8.3, 16.6, 0.86, '#ae3f53'],
] as const

export function Snowmen() {
  return snowmen.map(([x, z, scale, scarf]) => (
    <group key={x} position={[x, 0, z]} rotation={[0, x * 0.12, 0]} scale={scale}>
      <CuboidCollider args={[0.49, 0.72, 0.49]} position={[0, 0.72, 0]} />
      {[[0.44, 0.58], [1.1, 0.43], [1.69, 0.34]].map(([y, radius]) => (
        <mesh key={y} position={[0, y, 0]}>
          <sphereGeometry args={[radius, 12, 8]} />
          <meshStandardMaterial color="#e5eff8" roughness={0.83} />
        </mesh>
      ))}
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.365, 0.368, 0.13, 12]} />
        <meshStandardMaterial color={scarf} roughness={0.9} />
      </mesh>
      <Block position={[0.14, 1.29, 0.34]} rotation={[0.18, 0, 0.22]} size={[0.15, 0.35, 0.075]} color={scarf} />
      <mesh position={[0, 1.69, 0.39]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.085, 0.28, 8]} />
        <meshStandardMaterial color="#ea823d" />
      </mesh>
      {[-0.11, 0.11].map((eye) => (
        <Block key={eye} position={[eye, 1.79, 0.31]} size={[0.064, 0.064, 0.05]} color="#273446" />
      ))}
      <mesh position={[0, 2.0, 0]}>
        <cylinderGeometry args={[0.4, 0.42, 0.09, 12]} />
        <meshStandardMaterial color="#263447" />
      </mesh>
      <mesh position={[0, 2.17, 0]}>
        <cylinderGeometry args={[0.25, 0.27, 0.31, 12]} />
        <meshStandardMaterial color="#263447" />
      </mesh>
      {[-1, 1].map((side) => (
        <Block key={side} position={[side * 0.57, 1.15, 0]} rotation={[0, 0, side * 0.7]} size={[0.55, 0.07, 0.07]} color="#725041" />
      ))}
    </group>
  ))
}
