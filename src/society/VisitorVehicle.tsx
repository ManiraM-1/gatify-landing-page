import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, CatmullRomCurve3, DoubleSide, ShaderMaterial, Vector3, type Group } from 'three'
import { GATE_SECONDS, useDemo } from '../demo/DemoContext'
import { VISITORS } from '../demo/visitors'
import type { SocietyAssets } from './loadSociety'
import { ease } from './motion'
import { moverMaterial } from './moverMaterial'

const path = (points: [number, number][]) => new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0.16, z)), false, 'centripetal')

const ARRIVE = path([[-60, 50.2], [-34, 50.2], [-16, 50.2], [-9, 49.4], [-5.9, 47.6], [-5.6, 46.6]])
const ENTER = path([[-5.6, 46.6], [-5.6, 38], [-4.4, 32], [-2.4, 26], [-2.2, 12], [-3.4, 3], [-7, -5], [-7, -12], [-3.6, -17], [0.5, -19.6], [5.5, -20]])
const LEAVE = path([[-12.5, 50.1], [0, 50.4], [20, 50.4], [66, 50.4]])

const beamMaterial = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  side: DoubleSide,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    varying vec2 vUv;
    void main() {
      float along = 1.0 - vUv.x;
      float spread = mix(0.16, 0.5, along);
      float across = 1.0 - smoothstep(spread * 0.25, spread, abs(vUv.y - 0.5));
      float fall = pow(1.0 - along, 1.7) * smoothstep(0.0, 0.06, along);
      gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * across * fall * 0.55, 0.0);
    }
  `,
})

const shadowMaterial = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: beamMaterial.vertexShader,
  fragmentShader: `
    varying vec2 vUv;
    void main() {
      vec2 p = (vUv - 0.5) * 2.0;
      float d = length(max(abs(p) - vec2(0.55, 0.3), 0.0)) / 0.55;
      gl_FragColor = vec4(0.01, 0.015, 0.05, 0.62 * pow(max(0.0, 1.0 - d), 1.5));
    }
  `,
})

export function VisitorVehicle({ assets, still }: { assets: SocietyAssets; still: boolean }) {
  const { state } = useDemo()
  const car = useRef<Group>(null)
  const clock = useRef(0)
  const point = useMemo(() => new Vector3(), [])
  const ahead = useMemo(() => new Vector3(), [])

  useEffect(() => {
    clock.current = 0
  }, [state.gate, state.visitor])

  useFrame((_, delta) => {
    if (!car.current) return
    clock.current += delta
    const t = clock.current
    let curve = ARRIVE
    let u = 1
    let reversing = false
    if (state.gate === 'arriving') u = 1 - Math.pow(1 - Math.min(1, t / (GATE_SECONDS.arriving - 0.3)), 2.2)
    if (state.gate === 'entering') {
      curve = ENTER
      u = ease((t - 0.9) / 7.4)
    }
    if (state.gate === 'done') {
      curve = ENTER
      u = 1
    }
    if (state.gate === 'leaving') {
      reversing = t < 1.9
      if (reversing) u = 1 - 0.115 * ease(t / 1.8)
      else {
        curve = LEAVE
        const x = Math.min(1, (t - 1.9) / 3)
        u = x * x
      }
    }
    if (still && state.gate === 'arriving') u = 1
    car.current.visible = !(curve === LEAVE && u >= 0.995) && !(state.gate === 'done' && state.register[0]?.status === 'Turned away')
    curve.getPointAt(Math.min(1, u), point)
    const near = Math.min(0.999, u)
    curve.getTangentAt(near, ahead)
    car.current.position.copy(point)
    car.current.rotation.y = Math.atan2(ahead.z, -ahead.x)
  })

  const { vehicle } = VISITORS[state.visitor]
  const nose = vehicle === 'bike' ? -0.9 : -2.1
  return (
    <group ref={car}>
      <mesh geometry={assets.parts[vehicle]} material={moverMaterial} scale={vehicle === 'bike' ? 1.25 : 1.12} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={shadowMaterial} renderOrder={1}>
        <planeGeometry args={vehicle === 'bike' ? [3, 2] : [6.6, 4.2]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[nose - 5.4, 0.05, 0]} material={beamMaterial} renderOrder={2}>
        <planeGeometry args={[11, 6]} />
      </mesh>
      {(vehicle === 'bike' ? [0] : [-0.62, 0.62]).map((z) => (
        <mesh key={z} position={[nose - 0.32, 0.8, z]}>
          <sphereGeometry args={[0.14, 10, 8]} />
          <meshBasicMaterial color="#fff1d6" toneMapped={false} />
        </mesh>
      ))}
      {(vehicle === 'bike' ? [0] : [-0.72, 0.72]).map((z) => (
        <mesh key={z} position={[-nose + 0.24, 0.82, z]}>
          <boxGeometry args={[0.06, 0.14, 0.26]} />
          <meshBasicMaterial color="#e2342f" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
