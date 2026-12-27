import { Color, CustomBlending, DoubleSide, OneFactor, ShaderMaterial, type ShaderMaterialParameters } from 'three'
import { moverShader } from './shaders/movers'
import { sharedUniforms } from './uniforms'

export const NOT_MIRRORED = 1

export function shaderMaterial(shader: { vertex: string; fragment: string }, extra: ShaderMaterialParameters = {}) {
  return new ShaderMaterial({ vertexShader: shader.vertex, fragmentShader: shader.fragment, uniforms: sharedUniforms, ...extra })
}

export const addedLight: ShaderMaterialParameters = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneFactor,
}

export const moverMaterial = shaderMaterial(moverShader, { side: DoubleSide })

export function plainMaterial(colour: string, extra: ShaderMaterialParameters = {}) {
  return new ShaderMaterial({
    uniforms: { uColour: { value: new Color().setStyle(colour, '') } },
    vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uColour; void main() { gl_FragColor = vec4(uColour, 1.0); }',
    ...extra,
  })
}

const shadow = (falloff: string) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        ${falloff}
        gl_FragColor = vec4(vec3(0.01, 0.015, 0.05) * dark, dark);
      }
    `,
    premultipliedAlpha: true,
  })

export const contactShadowMaterial = shadow(`
  float d = length(max(abs(p) - vec2(0.55, 0.3), 0.0)) / 0.55;
  float dark = 0.66 * pow(max(0.0, 1.0 - d), 1.5);
`)

export const softShadowMaterial = shadow(`
  float along = 0.5 + p.y * 0.5;
  float across = 1.0 - smoothstep(0.1, 0.35 + along * 0.6, abs(p.x));
  float dark = 0.34 * across * smoothstep(0.0, 0.15, along) * (1.0 - smoothstep(0.55, 1.0, along));
`)
