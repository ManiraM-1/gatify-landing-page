import { Color, Matrix4, Vector2, Vector3, type Texture } from 'three'
import scene from './assets/scene.json'
import { createNoise } from './noiseTexture'

export const sharedUniforms = {
  uTime: { value: 0 },
  uCourt: { value: 0 },
  uLamp: { value: 0 },
  uTowerB: { value: 0 },
  uExposure: { value: 1.32 },
  uFog: { value: new Color(0.03, 0.05, 0.19) },
  uFogRange: { value: new Vector2(280, 620) },
  uRanges: { value: new Vector3(scene.range.base, scene.range.court, scene.range.lamp) },
  uSky: { value: null as Texture | null },
  uSkyTop: { value: scene.sky },
  uNoise: { value: createNoise() },
  uMirror: { value: null as Texture | null },
  uMirrorView: { value: new Matrix4() },
  uMirrorOn: { value: 0 },
  uMirrorPass: { value: 0 },
}

export const focusUniforms = {
  uFocus: { value: 300 },
  uKeep: { value: new Vector3(100, 100, 100) },
}
