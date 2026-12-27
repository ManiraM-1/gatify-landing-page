const screen = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const FOCUS = `
  uniform sampler2D uSharp;
  uniform sampler2D uDepth;
  uniform vec2 uLens;
  uniform float uFocus;
  uniform vec3 uKeep;
  float softness(vec2 at) {
    float stored = texture2D(uDepth, at).r * 2.0 - 1.0;
    float away = 2.0 * uLens.x * uLens.y / (uLens.y + uLens.x - stored * (uLens.y - uLens.x)) - uFocus;
    float behind = smoothstep(uKeep.y, uKeep.y + uKeep.z, away);
    float before = smoothstep(uKeep.x, uKeep.x + uKeep.z * 0.6, -away);
    return max(behind, before);
  }
`

export const softenShader = {
  vertex: screen,
  fragment: `
    uniform vec2 uStep;
    varying vec2 vUv;
    ${FOCUS}
    void main() {
      vec4 sum = vec4(0.0);
      float total = 0.0;
      for (int i = 0; i < 16; i++) {
        float turn = float(i) * 2.39996;
        vec2 at = vUv + vec2(cos(turn), sin(turn)) * sqrt((float(i) + 0.5) / 16.0) * uStep;
        float weight = 0.03 + softness(at);
        sum += texture2D(uSharp, at) * weight;
        total += weight;
      }
      gl_FragColor = sum / total;
    }
  `,
}

export const joinShader = {
  vertex: screen,
  fragment: `
    uniform sampler2D uSoft;
    varying vec2 vUv;
    ${FOCUS}
    void main() {
      gl_FragColor = mix(texture2D(uSharp, vUv), texture2D(uSoft, vUv), smoothstep(0.05, 0.7, softness(vUv)));
    }
  `,
}
