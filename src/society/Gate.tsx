import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { useDemo } from '../demo/DemoContext'
import type { SocietyAssets } from './loadSociety'
import { approach } from './motion'
import { moverMaterial } from './moverMaterial'

export function Gate({ assets }: { assets: SocietyAssets }) {
  const { state } = useDemo()
  const boom = useRef<Group>(null)
  const left = useRef<Group>(null)
  const right = useRef<Group>(null)
  const opening = useRef(0)
  const clock = useRef(0)

  useFrame((_, delta) => {
    clock.current = state.gate === 'entering' ? clock.current + delta : 0
    const open = state.gate === 'entering' && clock.current < 6.2
    opening.current = approach(opening.current, open ? 1 : 0, open ? 2.6 : 1.8, delta)
    if (boom.current) boom.current.rotation.z = -opening.current * 1.36
    if (left.current) left.current.rotation.y = opening.current * 1.5
    if (right.current) right.current.rotation.y = Math.PI - opening.current * 1.5
  })

  const { boom: boomShape, leaf } = assets.parts
  return (
    <group>
      <group ref={boom} position={[-1.25, 1.05, 43.65]}>
        <mesh geometry={boomShape} material={moverMaterial} scale={[1.6, 1.3, 1.3]} />
      </group>
      <group position={[3.25, 1.05, 43.65]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={boomShape} material={moverMaterial} scale={[1.55, 1.3, 1.3]} />
      </group>
      <group ref={left} position={[-9.45, 0, 39.2]}>
        <mesh geometry={leaf} material={moverMaterial} scale={[1.12, 1, 1]} />
      </group>
      <group ref={right} position={[-1.05, 0, 39.2]}>
        <mesh geometry={leaf} material={moverMaterial} scale={[1.12, 1, 1]} />
      </group>
      <group position={[3.05, 0, 39.2]}>
        <mesh geometry={leaf} material={moverMaterial} scale={[1.12, 1, 1]} />
      </group>
      <group position={[11.45, 0, 39.2]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={leaf} material={moverMaterial} scale={[1.12, 1, 1]} />
      </group>
    </group>
  )
}
