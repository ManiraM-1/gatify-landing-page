import { FOG, FRESNEL, GRADE, MIRROR, SKY } from './common'

const paneVertex = (state: string, value: string) => `
  ${state}
  flat varying vec3 vState;
  varying vec2 vPane;
  varying vec3 vPlace;
  varying float vDepth;
  void main() {
    vState = ${value};
    vPane = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPlace = world.xyz;
    vec4 view = viewMatrix * world;
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`

export const windowShader = {
  vertex: paneVertex('attribute vec3 _state;', '_state'),
  fragment: `
    uniform float uTime;
    flat varying vec3 vState;
    varying vec2 vPane;
    varying vec3 vPlace;
    varying float vDepth;
    ${SKY}
    ${MIRROR}
    ${FRESNEL}
    ${FOG}
    ${GRADE}
    float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
    void main() {
      vec3 toEye = normalize(cameraPosition - vPlace);
      vec3 normal = normalize(cross(dFdx(vPlace), dFdy(vPlace)));
      normal *= sign(dot(normal, toEye) + 0.00001);
      float seed = vState.z;
      float lit = vState.x;
      float change = step(0.965, hash(floor(uTime / 7.0 + seed * 9.0) + seed * 311.0));
      if (seed != 0.5) lit = mix(lit, lit > 0.05 ? 0.0 : 0.75, change);
      vec3 warm = mix(vec3(1.0, 0.44, 0.13), vec3(1.0, 0.64, 0.32), vState.y);
      if (vState.y > 0.95) warm = vec3(0.42, 0.62, 1.0);
      float ceiling = mix(0.62, 1.2, smoothstep(0.0, 1.0, vPane.y));
      float curtain = step(hash(seed + 4.0) * 0.55, vPane.x) * step(vPane.x, 1.0 - hash(seed + 8.0) * 0.4);
      vec3 room = warm * lit * ceiling * mix(0.5, 1.0, curtain) * 1.9;

      vec3 tilt = (vec3(hash(seed + 1.7), hash(seed + 5.1), hash(seed + 9.3)) - 0.5) * 0.09;
      tilt.y += (vPane.y - 0.5) * 0.05;
      vec3 bounce = reflect(-toEye, normalize(normal + tilt));
      bounce.y = abs(bounce.y);
      float amount = fresnel(dot(normal, toEye), 0.13);
      vec3 outside = skyFrom(bounce, 0.1) * amount * 1.15;
      vec3 colour = room * (1.0 - amount) + vec3(0.008, 0.012, 0.03) + outside;
      gl_FragColor = vec4(grade(applyFog(colour, vDepth)), 1.0);
    }
  `,
}

export const waterShader = {
  vertex: paneVertex('', 'vec3(0.0)'),
  fragment: `
    uniform float uTime;
    uniform sampler2D uNoise;
    varying vec2 vPane;
    varying vec3 vPlace;
    varying float vDepth;
    ${SKY}
    ${MIRROR}
    ${FRESNEL}
    ${FOG}
    ${GRADE}
    void main() {
      vec3 toEye = normalize(cameraPosition - vPlace);
      vec2 p = vPlace.xz * 1.15;
      float t = uTime * 0.55;
      vec2 q = p + vec2(sin(p.y * 1.3 + t), cos(p.x * 1.1 - t)) * 0.7;
      float net = abs(sin(q.x * 1.5 + sin(q.y * 1.2 + t))) * abs(sin(q.y * 1.4 - t * 0.7));
      float caustic = pow(1.0 - net, 9.0);
      float edge = smoothstep(0.0, 0.16, min(min(vPane.x, 1.0 - vPane.x), min(vPane.y, 1.0 - vPane.y)));
      vec3 colour = mix(vec3(0.16, 0.52, 0.72), vec3(0.02, 0.15, 0.37), edge) + caustic * vec3(0.07, 0.16, 0.19);

      vec2 ripple = texture2D(uNoise, vPlace.xz / 9.0 + uTime * 0.012).ra + texture2D(uNoise, vPlace.zx / 5.0 - uTime * 0.017).ar - 1.0;
      vec3 normal = normalize(vec3(ripple.x * 0.16, 1.0, ripple.y * 0.16));
      vec3 mirrored = skyFrom(reflect(-toEye, normal), 0.1);
      if (uMirrorOn > 0.5) {
        vec4 seen = mirrorAt(vPlace, ripple * vec2(0.010, 0.022), 0.8);
        mirrored = mirrored * (1.0 - seen.a) + seen.rgb * 0.75;
      }
      float amount = min(0.7, fresnel(dot(normal, toEye), 0.04) * 1.55);
      colour = colour * (1.0 - amount * 0.7) + mirrored * amount;
      gl_FragColor = vec4(grade(applyFog(colour, vDepth)), 1.0);
    }
  `,
}
