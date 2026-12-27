import { useMemo } from 'react'
import {
  AdditiveBlending,
  BufferGeometry,
  CustomBlending,
  DoubleSide,
  Float32BufferAttribute,
  MeshBasicMaterial,
  NoBlending,
  OneFactor,
  ShaderMaterial,
} from 'three'
import scene from './assets/scene.json'
import type { SocietyAssets } from './loadSociety'
import { buildingShader, bulbShader, glowShader, waterShader, windowShader } from './shaders'
import { sharedUniforms } from './uniforms'

const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
]

function glowQuads(): BufferGeometry {
  const place: number[] = []
  const corner: number[] = []
  const size: number[] = []
  const group: number[] = []
  const tint: number[] = []
  const index: number[] = []
  const add = (at: number[], s: number, g: number, colour: number[]) => {
    const first = size.length
    for (const xy of CORNERS) {
      place.push(...at)
      corner.push(...xy)
      size.push(s)
      group.push(g)
      tint.push(...colour)
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  for (const [x, y, z, power] of scene.lamps) {
    if (power >= 160) add([x, y, z], 6.5, 0, [0.62, 0.38, 0.18])
    else if (power < 6) add([x, y, z], 1.8, 0, [0.3, 0.18, 0.08])
  }
  for (const at of scene.courtLights) add(at, 9, 1, [0.95, 1.05, 1.3])
  add(scene.anchors.lamp, 11, 2, [0.9, 0.58, 0.3])
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(place, 3))
  geometry.setAttribute('corner', new Float32BufferAttribute(corner, 2))
  geometry.setAttribute('size', new Float32BufferAttribute(size, 1))
  geometry.setAttribute('group', new Float32BufferAttribute(group, 1))
  geometry.setAttribute('tint', new Float32BufferAttribute(tint, 3))
  geometry.setIndex(index)
  return geometry
}

function shaderMaterial(shader: { vertex: string; fragment: string }, extra = {}) {
  return new ShaderMaterial({ vertexShader: shader.vertex, fragmentShader: shader.fragment, uniforms: sharedUniforms, ...extra })
}

export function Buildings({ assets }: { assets: SocietyAssets }) {
  const { parts } = assets

  const materials = useMemo(
    () => ({
      building: shaderMaterial(buildingShader, {
        uniforms: {
          ...sharedUniforms,
          uBaseLight: { value: assets.baseLight },
          uCourtLight: { value: assets.courtLight },
          uLampLight: { value: assets.lampLight },
        },
        side: DoubleSide,
        blending: NoBlending,
      }),
      window: shaderMaterial(windowShader, { side: DoubleSide }),
      water: shaderMaterial(waterShader),
      bulb: shaderMaterial(bulbShader, { side: DoubleSide }),
      glow: shaderMaterial(glowShader, {
        transparent: true,
        depthWrite: false,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneFactor,
      }),
      glass: new MeshBasicMaterial({
        color: '#7f93d6',
        transparent: true,
        opacity: 0.1,
        side: DoubleSide,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    }),
    [assets],
  )
  const glows = useMemo(glowQuads, [])

  return (
    <group>
      <mesh geometry={parts.static} material={materials.building} />
      <mesh geometry={parts.table} material={materials.building} />
      <mesh geometry={parts.win} material={materials.window} />
      <mesh geometry={parts.water} material={materials.water} />
      <mesh geometry={parts.glow} material={materials.bulb} />
      <mesh geometry={parts.glass} material={materials.glass} renderOrder={2} />
      <mesh geometry={glows} material={materials.glow} renderOrder={3} frustumCulled={false} />
    </group>
  )
}
