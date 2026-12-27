import { Color, Vector2, Vector3 } from 'three'
import scene from './assets/scene.json'

export const sharedUniforms = {
  uTime: { value: 0 },
  uCourt: { value: 0 },
  uLamp: { value: 0 },
  uTowerB: { value: 0 },
  uExposure: { value: 1.42 },
  uFog: { value: new Color(0.03, 0.05, 0.19) },
  uFogRange: { value: new Vector2(280, 620) },
  uRanges: { value: new Vector3(scene.range.base, scene.range.court, scene.range.lamp) },
}
