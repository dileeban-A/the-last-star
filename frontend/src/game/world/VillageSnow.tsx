import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ShaderMaterial } from 'three'

const flakes = new Float32Array(Array.from({ length: 1050 }, (_, index) => {
  const phase = Math.sin((index + 1) * 127.1) * 43758.5453
  const fraction = phase - Math.floor(phase)
  return (index % 3 === 1 ? 22 : 102) * fraction - (index % 3 === 1 ? 0 : 51)
}))
const vertexShader = `
  uniform float time;
  varying float opacity;
  void main() {
    float rate = 0.56 + fract(position.x * 1.77) * 0.6;
    float y = mod(position.y - time * rate, 22.0);
    vec3 drift = vec3(sin(time * 0.38 + position.z) * 0.55, y, cos(time * 0.32 + position.x) * 0.4);
    vec4 view = modelViewMatrix * vec4(position.x + drift.x, y, position.z + drift.z, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(24.0 / max(-view.z, 1.0), 1.25, 3.8);
    opacity = smoothstep(0.0, 1.1, y) * (1.0 - smoothstep(65.0, 140.0, -view.z));
  }
`
const fragmentShader = `
  varying float opacity;
  void main() {
    float edge = 1.0 - smoothstep(0.12, 0.5, distance(gl_PointCoord, vec2(0.5)));
    gl_FragColor = vec4(0.93, 0.97, 1.0, opacity * edge * 0.68);
  }
`

export function VillageSnow({ animate }: { animate: boolean }) {
  const material = useRef<ShaderMaterial>(null)
  const [uniforms] = useState(() => ({ time: { value: 0 } }))

  useFrame((_, delta) => {
    if (animate && material.current) material.current.uniforms.time.value += Math.min(delta, 0.06)
  })

  return (
    <points name="Village snowfall" frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[flakes, 3]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
        transparent depthWrite={false} />
    </points>
  )
}
