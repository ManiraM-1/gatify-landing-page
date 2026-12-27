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

const POWER = `
  uniform float uCourt;
  uniform float uLamp;
  float powerOf(float group) {
    return group < 0.5 ? 1.0 : (group < 1.5 ? uCourt * 0.9 : uLamp);
  }
`

export const glowShader = {
  vertex: `
    attribute vec2 corner;
    attribute float size;
    attribute float group;
    attribute vec3 tint;
    ${POWER}
    varying vec3 vTint;
    varying vec2 vCorner;
    void main() {
      vCorner = corner;
      vTint = tint * powerOf(group);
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

export const shaftShader = {
  vertex: `
    attribute float along;
    attribute float group;
    attribute vec3 tint;
    ${POWER}
    varying vec3 vTint;
    varying vec3 vNormal;
    varying vec3 vPlace;
    varying float vAlong;
    void main() {
      vAlong = along;
      vTint = tint * powerOf(group);
      vNormal = normal;
      vPlace = position;
      gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: `
    uniform sampler2D uNoise;
    uniform float uTime;
    varying vec3 vTint;
    varying vec3 vNormal;
    varying vec3 vPlace;
    varying float vAlong;
    void main() {
      vec3 toEye = normalize(cameraPosition - vPlace);
      float core = pow(abs(dot(normalize(vNormal), toEye)), 1.7);
      float fall = pow(1.0 - vAlong, 1.5) * smoothstep(0.0, 0.05, vAlong);
      float dust = 0.7 + 0.6 * texture2D(uNoise, vec2(vPlace.x + vPlace.z, vPlace.y) / 15.0 + uTime * 0.004).r;
      gl_FragColor = vec4(vTint * core * fall * dust, 0.0);
    }
  `,
}
