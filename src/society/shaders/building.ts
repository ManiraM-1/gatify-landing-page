import { FOG, FRESNEL, GRADE, MIRROR, SKY } from './common'

const LEAF = 1
const GRASS = 2
const ROAD = 3
const PAVING = 4
const HEDGE = 10
const MARKING = 12

const SURFACES = [
  [0.75, 0.3, 0.05, 0.07],
  [0.95, 0, 0, 0],
  [0.95, 0, 0.34, 0.26],
  [0.5, 0.6, 0.2, 0.12],
  [0.58, 0.4, 0.1, 0.1],
  [0.4, 0.45, 0.04, 0.04],
  [0.36, 0.5, 0.05, 0.05],
  [0.5, 0.45, 0.2, 0.16],
  [0.14, 1, 0, 0],
  [0.05, 1.3, 0, 0],
  [0.95, 0, 0.5, 0.3],
  [0.8, 0.2, 0.1, 0.12],
  [0.6, 0.4, 0.2, 0.16],
]

export const buildingShader = {
  vertex: `
    attribute vec4 color;
    varying vec3 vAlbedo;
    varying vec2 vLightUv;
    varying vec3 vPlace;
    varying float vDepth;
    flat varying int vKind;
    flat varying vec4 vSurface;
    const vec4 SURFACES[13] = vec4[13](${SURFACES.map((s) => `vec4(${s.map((v) => v.toFixed(2)).join(', ')})`).join(', ')});
    void main() {
      vAlbedo = color.rgb * color.rgb;
      vKind = clamp(int(color.a * 255.0 / 16.0 + 0.5), 0, 12);
      vSurface = SURFACES[vKind];
      vLightUv = uv;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vPlace = world.xyz;
      vec4 view = viewMatrix * world;
      vDepth = -view.z;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragment: `
    uniform sampler2D uBaseLight;
    uniform sampler2D uCourtLight;
    uniform sampler2D uLampLight;
    uniform sampler2D uNoise;
    uniform vec3 uRanges;
    uniform float uCourt;
    uniform float uLamp;
    uniform float uTowerB;
    varying vec3 vAlbedo;
    varying vec2 vLightUv;
    varying vec3 vPlace;
    varying float vDepth;
    flat varying int vKind;
    flat varying vec4 vSurface;
    const vec3 AFTERGLOW = vec3(0.9553, 0.0995, 0.2786);
    ${SKY}
    ${MIRROR}
    ${FRESNEL}
    ${FOG}
    ${GRADE}
    vec3 lightFrom(sampler2D map, float range) {
      vec3 stored = texture2D(map, vLightUv).rgb;
      return stored * stored * range;
    }
    vec4 finished(vec3 colour) {
      float table = 1.0 - step(-2.9, vPlace.y);
      float alpha = 1.0 - table * smoothstep(70.0, 165.0, length(vPlace.xz));
      return vec4(grade(applyFog(colour, vDepth)) * alpha, alpha);
    }
    void main() {
      vec3 acrossX = dFdx(vPlace);
      vec3 acrossY = dFdy(vPlace);
      if (uMirrorPass > 0.5 && vPlace.y < 0.4) discard;

      vec3 light = lightFrom(uBaseLight, uRanges.x);
      light += lightFrom(uCourtLight, uRanges.y) * uCourt;
      light += lightFrom(uLampLight, uRanges.z) * uLamp * 1.6;
      vec2 fromLamp = vPlace.xz - vec2(6.7, 14.0);
      light += vec3(1.9, 1.15, 0.58) * exp(-dot(fromLamp, fromLamp) / 16.0) * uLamp * step(vPlace.y, 0.4);
      float inTowerB = step(abs(vPlace.x - 3.0), 13.5) * step(abs(vPlace.z + 30.5), 10.0) * step(0.4, vPlace.y);
      light += vec3(0.05, 0.14, 0.62) * uTowerB * inTowerB;

      if (uMirrorPass > 0.5) {
        gl_FragColor = vec4(grade(vAlbedo * light), 1.0);
        return;
      }

      vec3 toEye = normalize(cameraPosition - vPlace);
      if (vKind == ${LEAF}) {
        float behind = pow(max(dot(-toEye, AFTERGLOW), 0.0), 2.0);
        vec3 leaf = vAlbedo * light + vAlbedo * vec3(1.5, 0.95, 0.24) * behind * (0.35 + light);
        gl_FragColor = vec4(grade(applyFog(leaf, vDepth)), 1.0);
        return;
      }
      #if DETAIL == 0
        gl_FragColor = finished(vAlbedo * light);
      #else
      vec3 normal = normalize(cross(acrossX, acrossY));
      normal *= sign(dot(normal, toEye) + 0.00001);
      vec3 lean = abs(normal);
      bool level = lean.y > 0.6;
      vec2 spot = level ? vPlace.xz : (lean.x > lean.z ? vPlace.zy : vPlace.xy);
      vec4 broad = texture2D(uNoise, spot / 23.0);
      vec4 fine = texture2D(uNoise, spot / 3.1 + 0.37);

      vec3 albedo = vAlbedo;
      float roughness = clamp(vSurface.x + (fine.r - 0.5) * 0.3, 0.03, 1.0);
      float shine = vSurface.y;
      float tone = 1.0 + (fine.g - 0.5) * 2.0 * vSurface.z + (broad.r - 0.5) * 2.0 * vSurface.w;
      float damp = 0.0;

      if (vKind == ${GRASS} || vKind == ${HEDGE}) {
        albedo *= mix(vec3(0.82, 1.02, 0.86), vec3(1.2, 1.08, 0.74), smoothstep(0.3, 0.7, broad.a));
      }
      if (vKind == ${ROAD} || vKind == ${MARKING}) {
        damp = smoothstep(0.5, 0.68, broad.r + (fine.a - 0.5) * 0.18);
        roughness = mix(roughness, 0.2, damp * 0.8);
        shine = mix(shine, 0.95, damp);
        tone *= 1.0 - 0.24 * damp;
      }
      if (vKind == ${PAVING} && level) {
        vec2 slab = spot / vec2(1.6, 0.8);
        slab.x += 0.5 * mod(floor(slab.y), 2.0);
        vec2 width = fwidth(spot / vec2(1.6, 0.8)) + 0.0001;
        vec2 edge = abs(fract(slab) - 0.5);
        vec2 joint = smoothstep(0.5 - vec2(0.022, 0.045) - width, vec2(0.5), edge);
        float seen = 1.0 - smoothstep(0.12, 0.4, max(width.x, width.y));
        float each = fract(sin(dot(floor(slab), vec2(12.99, 78.23))) * 43758.55);
        tone *= 1.0 + seen * ((each - 0.5) * 0.16 - max(joint.x, joint.y) * 0.3);
      }
      if (vKind == 0 && !level) {
        float rain = texture2D(uNoise, vec2(spot.x / 5.0, spot.y / 70.0)).r;
        tone *= 1.0 - 0.1 * smoothstep(0.5, 0.75, rain);
      }

      vec3 colour = albedo * tone * light;

      if (vKind == ${HEDGE}) {
        float through = pow(max(dot(-toEye, AFTERGLOW), 0.0), 2.0);
        colour += albedo * vec3(1.5, 0.95, 0.24) * through * (0.35 + light);
      } else if (DETAIL > 1 && shine > 0.0) {
        float facing = dot(normal, toEye);
        vec3 bounce = reflect(-toEye, normal);
        vec3 seenSky = skyFrom(bounce, roughness) * 0.7 * smoothstep(0.0, 0.4, dot(light, vec3(0.33)));
        if (level && vPlace.y < 0.45 && uMirrorOn > 0.5) {
          vec2 stir = (fine.ra - 0.5) * 0.006;
          float reach = 0.004 + roughness * 0.02;
          float soft = 0.6 + roughness * 4.5;
          vec4 seen = mirrorAt(vPlace, stir, soft) * 0.4;
          seen += mirrorAt(vPlace, stir + vec2(0.0, reach), soft) * 0.2;
          seen += mirrorAt(vPlace, stir - vec2(0.0, reach), soft) * 0.2;
          seen += mirrorAt(vPlace, stir - vec2(0.0, reach * 2.2), soft + 0.6) * 0.2;
          seenSky = seenSky * (1.0 - seen.a) + seen.rgb;
        }
        float amount = fresnel(facing, vKind == 5 ? 0.18 : 0.045) * shine * mix(1.0, 0.55, roughness);
        colour = colour * (1.0 - amount * 0.6) + seenSky * amount;
      }

      gl_FragColor = finished(colour);
      #endif
    }
  `,
}
