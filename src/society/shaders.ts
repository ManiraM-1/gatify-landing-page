const FOG = `
  uniform vec3 uFog;
  uniform vec2 uFogRange;
  vec3 applyFog(vec3 colour, float depth) {
    return mix(colour, uFog, smoothstep(uFogRange.x, uFogRange.y, depth) * 0.75);
  }
`

const GRADE = `
  uniform float uExposure;
  vec3 grade(vec3 c) {
    c *= uExposure;
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  }
`

export const buildingShader = {
  vertex: `
    attribute vec3 color;
    varying vec3 vAlbedo;
    varying vec2 vLightUv;
    varying vec3 vPlace;
    varying float vDepth;
    void main() {
      vAlbedo = color * color;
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
    uniform vec3 uRanges;
    uniform float uCourt;
    uniform float uLamp;
    uniform float uTowerB;
    varying vec3 vAlbedo;
    varying vec2 vLightUv;
    varying vec3 vPlace;
    varying float vDepth;
    ${FOG}
    ${GRADE}
    vec3 lightFrom(sampler2D map, float range) {
      vec3 stored = texture2D(map, vLightUv).rgb;
      return stored * stored * range;
    }
    void main() {
      vec3 light = lightFrom(uBaseLight, uRanges.x);
      light += lightFrom(uCourtLight, uRanges.y) * uCourt;
      light += lightFrom(uLampLight, uRanges.z) * uLamp * 1.6;
      vec2 fromLamp = vPlace.xz - vec2(6.7, 14.0);
      light += vec3(1.9, 1.15, 0.58) * exp(-dot(fromLamp, fromLamp) / 16.0) * uLamp * step(vPlace.y, 0.4);
      float inTowerB = step(abs(vPlace.x - 3.0), 13.5) * step(abs(vPlace.z + 30.5), 10.0) * step(0.4, vPlace.y);
      light += vec3(0.05, 0.14, 0.62) * uTowerB * inTowerB;
      vec3 colour = grade(applyFog(vAlbedo * light, vDepth));
      float table = 1.0 - step(-2.9, vPlace.y);
      float alpha = 1.0 - table * smoothstep(70.0, 165.0, length(vPlace.xz));
      gl_FragColor = vec4(colour * alpha, alpha);
    }
  `,
}

export const windowShader = {
  vertex: `
    attribute vec3 _state;
    flat varying vec3 vState;
    varying vec2 vPane;
    varying vec3 vPlace;
    varying float vDepth;
    void main() {
      vState = _state;
      vPane = uv;
      vec4 world = modelMatrix * vec4(position, 1.0);
      vPlace = world.xyz;
      vec4 view = viewMatrix * world;
      vDepth = -view.z;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragment: `
    uniform float uTime;
    flat varying vec3 vState;
    varying vec2 vPane;
    varying vec3 vPlace;
    varying float vDepth;
    ${FOG}
    ${GRADE}
    float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
    void main() {
      float seed = vState.z;
      float lit = vState.x;
      float change = step(0.965, hash(floor(uTime / 7.0 + seed * 9.0) + seed * 311.0));
      if (seed != 0.5) lit = mix(lit, lit > 0.05 ? 0.0 : 0.75, change);
      vec3 warm = mix(vec3(1.0, 0.44, 0.13), vec3(1.0, 0.64, 0.32), vState.y);
      if (vState.y > 0.95) warm = vec3(0.42, 0.62, 1.0);
      float ceiling = mix(0.62, 1.2, smoothstep(0.0, 1.0, vPane.y));
      float curtain = step(hash(seed + 4.0) * 0.55, vPane.x) * step(vPane.x, 1.0 - hash(seed + 8.0) * 0.4);
      vec3 room = warm * lit * ceiling * mix(0.5, 1.0, curtain) * 1.9;
      vec3 toEye = normalize(cameraPosition - vPlace);
      vec3 glass = mix(vec3(0.010, 0.015, 0.038), vec3(0.045, 0.062, 0.14), pow(1.0 - abs(toEye.y), 3.0));
      glass += vec3(0.03, 0.04, 0.085) * smoothstep(0.35, 1.0, vPane.y) * hash(seed + 2.0);
      gl_FragColor = vec4(grade(applyFog(room + glass, vDepth)), 1.0);
    }
  `,
}

export const waterShader = {
  vertex: windowShader.vertex.replace('attribute vec3 _state;', '').replace('vState = _state;', 'vState = vec3(0.0);'),
  fragment: `
    uniform float uTime;
    flat varying vec3 vState;
    varying vec2 vPane;
    varying vec3 vPlace;
    varying float vDepth;
    ${FOG}
    ${GRADE}
    void main() {
      vec2 p = vPlace.xz * 1.15;
      float t = uTime * 0.55;
      vec2 q = p + vec2(sin(p.y * 1.3 + t), cos(p.x * 1.1 - t)) * 0.7;
      float net = abs(sin(q.x * 1.5 + sin(q.y * 1.2 + t))) * abs(sin(q.y * 1.4 - t * 0.7));
      float caustic = pow(1.0 - net, 9.0);
      float edge = smoothstep(0.0, 0.16, min(min(vPane.x, 1.0 - vPane.x), min(vPane.y, 1.0 - vPane.y)));
      vec3 colour = mix(vec3(0.16, 0.52, 0.72), vec3(0.025, 0.2, 0.44), edge) + caustic * vec3(0.10, 0.22, 0.26) + vState;
      gl_FragColor = vec4(grade(applyFog(colour, vDepth)), 1.0);
    }
  `,
}

export const bulbShader = {
  vertex: `
    varying vec2 vBulb;
    void main() {
      vBulb = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: `
    uniform float uCourt;
    uniform float uLamp;
    varying vec2 vBulb;
    void main() {
      float group = floor(vBulb.x + 0.5);
      float power = 1.0;
      vec3 colour = vec3(1.0, 0.86, 0.66);
      if (group == 1.0) { power = min(1.0, uCourt * 1.43); colour = vec3(0.95, 0.98, 1.0); }
      if (group == 2.0) power = uLamp;
      if (group == 3.0) colour = vec3(1.0, 0.94, 0.84);
      gl_FragColor = vec4(mix(vec3(0.10, 0.12, 0.2), colour, power), 1.0);
    }
  `,
}

export const glowShader = {
  vertex: `
    attribute vec2 corner;
    attribute float size;
    attribute float group;
    attribute vec3 tint;
    uniform float uCourt;
    uniform float uLamp;
    varying vec3 vTint;
    varying vec2 vCorner;
    void main() {
      vCorner = corner;
      float power = group < 0.5 ? 1.0 : (group < 1.5 ? uCourt * 0.9 : uLamp);
      vTint = tint * power;
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      view.xy += corner * size * 0.5;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragment: `
    varying vec3 vTint;
    varying vec2 vCorner;
    void main() {
      float d = length(vCorner);
      float halo = pow(max(0.0, 1.0 - d), 2.6);
      gl_FragColor = vec4(vTint * halo, 0.0);
    }
  `,
}
