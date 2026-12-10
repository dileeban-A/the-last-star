import { Canvas } from '@react-three/fiber'
import { Sparkles } from 'lucide-react'
import { GoldenStar } from '@/scenes/GoldenStar'
import { SceneBoundary } from '@/scenes/SceneBoundary'

function SceneFallback() {
  return (
    <div className="scene-fallback">
      <Sparkles size={64} strokeWidth={1} aria-hidden="true" />
      <p>3D preview is unavailable.</p>
    </div>
  )
}

export default function StarScene({ animate }: { animate: boolean }) {
  return (
    <SceneBoundary fallback={<SceneFallback />}>
      <Canvas
        role="img"
        aria-label="Golden three-dimensional star"
        camera={{ position: [0, 0, 5.2], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={animate ? 'always' : 'demand'}
        fallback={<SceneFallback />}
      >
        <ambientLight intensity={1.45} />
        <directionalLight color="#fff1cc" position={[-3, 4, 5]} intensity={3} />
        <directionalLight color="#7299d9" position={[3, 1, -4]} intensity={2} />
        <GoldenStar animate={animate} />
      </Canvas>
    </SceneBoundary>
  )
}
