import { useMemo } from 'react'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Vector3 } from 'three'
import scene from './assets/scene.json'
import { NOT_MIRRORED, addedLight, shaderMaterial } from './materials'
import { shaftShader } from './shaders/lights'

const SIDES = 20
const STREET_POWER = 160

interface Shaft {
  from: Vector3
  toward: Vector3
  width: number
  group: number
  tint: number[]
}

function shaftList(): Shaft[] {
  const down = (at: number[]) => new Vector3(at[0], 0.4, at[2])
  const street: Shaft[] = scene.lamps
    .filter(([, , , power]) => power >= STREET_POWER)
    .map((at) => ({ from: new Vector3(at[0], at[1], at[2]), toward: down(at), width: 3.4, group: 0, tint: [0.46, 0.29, 0.14] }))
  const repaired = scene.anchors.lamp
  street.push({ from: new Vector3(...repaired), toward: down(repaired), width: 3.8, group: 2, tint: [0.6, 0.38, 0.19] })
  const court = scene.courtLights.map((at) => ({
    from: new Vector3(...at),
    toward: new Vector3(-27.7 + (at[0] + 27.7) * 0.3, 1, 26.25 + (at[2] - 26.25) * 0.35),
    width: 4.2,
    group: 1,
    tint: [0.3, 0.35, 0.46],
  }))
  return [...street, ...court]
}

function shaftGeometry(): BufferGeometry {
  const position: number[] = []
  const normal: number[] = []
  const along: number[] = []
  const group: number[] = []
  const tint: number[] = []
  const index: number[] = []
  const side = new Vector3()
  const across = new Vector3()
  const out = new Vector3()
  const slope = new Vector3()
  for (const shaft of shaftList()) {
    const axis = shaft.toward.clone().sub(shaft.from)
    side.set(1, 0, 0).cross(axis).normalize()
    across.copy(axis).cross(side).normalize()
    const first = along.length
    for (let i = 0; i <= SIDES; i++) {
      const turn = (i / SIDES) * Math.PI * 2
      out.copy(side).multiplyScalar(Math.cos(turn)).addScaledVector(across, Math.sin(turn))
      slope.copy(out).multiplyScalar(axis.length()).addScaledVector(axis, -shaft.width / axis.length()).normalize()
      for (const end of [0, 1]) {
        position.push(...shaft.from.clone().addScaledVector(axis, end).addScaledVector(out, 0.12 + end * shaft.width).toArray())
        normal.push(slope.x, slope.y, slope.z)
        along.push(end)
        group.push(shaft.group)
        tint.push(...shaft.tint)
      }
      if (i < SIDES) {
        const a = first + i * 2
        index.push(a, a + 1, a + 3, a, a + 3, a + 2)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3))
  geometry.setAttribute('along', new Float32BufferAttribute(along, 1))
  geometry.setAttribute('group', new Float32BufferAttribute(group, 1))
  geometry.setAttribute('tint', new Float32BufferAttribute(tint, 3))
  geometry.setIndex(index)
  return geometry
}

export function LightShafts() {
  const geometry = useMemo(shaftGeometry, [])
  const material = useMemo(() => shaderMaterial(shaftShader, { ...addedLight, side: DoubleSide }), [])
  return <mesh geometry={geometry} material={material} layers={NOT_MIRRORED} renderOrder={4} frustumCulled={false} />
}
