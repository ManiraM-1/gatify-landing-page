import { Box3, BufferAttribute, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, Texture, TextureLoader, Vector3, type BufferGeometry, type Mesh } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import modelUrl from './assets/society.glb?url'
import baseLightUrl from './assets/light-base.webp?url'
import courtLightUrl from './assets/light-court.webp?url'
import lampLightUrl from './assets/light-lamp.webp?url'
import skyUrl from './assets/sky.webp?url'
import { sharedUniforms } from './uniforms'

export type PartName =
  | 'static'
  | 'table'
  | 'win'
  | 'glass'
  | 'water'
  | 'glow'
  | 'van'
  | 'suv'
  | 'bike'
  | 'boom'
  | 'leaf'
  | 'playerA'
  | 'playerB'
  | 'arm'

export interface SocietyAssets {
  parts: Record<PartName, BufferGeometry>
  baseLight: Texture
  courtLight: Texture
  lampLight: Texture
}

async function loadLight(url: string): Promise<Texture> {
  const texture = await new TextureLoader().loadAsync(url)
  texture.flipY = false
  texture.colorSpace = NoColorSpace
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  return texture
}

async function loadSky(): Promise<Texture> {
  const texture = await new TextureLoader().loadAsync(skyUrl)
  texture.colorSpace = NoColorSpace
  texture.wrapS = RepeatWrapping
  texture.minFilter = LinearMipmapLinearFilter
  return texture
}

async function loadParts(): Promise<Record<PartName, BufferGeometry>> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const model = await loader.loadAsync(modelUrl)
  model.scene.updateMatrixWorld(true)
  const parts: Partial<Record<PartName, BufferGeometry>> = {}
  model.scene.traverse((node) => {
    const mesh = node as Mesh
    if (mesh.isMesh) parts[mesh.name as PartName] = bakeTransform(mesh)
  })
  return parts as Record<PartName, BufferGeometry>
}

function bakeTransform(mesh: Mesh): BufferGeometry {
  const geometry = mesh.geometry
  const packed = geometry.getAttribute('position')
  const plain = new Float32Array(packed.count * 3)
  const point = new Vector3()
  for (let i = 0; i < packed.count; i++) {
    point.fromBufferAttribute(packed, i).applyMatrix4(mesh.matrixWorld).toArray(plain, i * 3)
  }
  const result = geometry.clone()
  result.setAttribute('position', new BufferAttribute(plain, 3))
  result.boundingBox = new Box3().setFromArray(plain)
  result.computeBoundingSphere()
  return result
}

let pending: Promise<SocietyAssets> | null = null

export function loadSociety(): Promise<SocietyAssets> {
  pending ??= Promise.all([loadParts(), loadLight(baseLightUrl), loadLight(courtLightUrl), loadLight(lampLightUrl), loadSky()]).then(
    ([parts, baseLight, courtLight, lampLight, sky]) => {
      sharedUniforms.uSky.value = sky
      return { parts, baseLight, courtLight, lampLight }
    },
  )
  return pending
}
