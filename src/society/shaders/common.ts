export const SKY = `
  uniform sampler2D uSky;
  uniform float uSkyTop;
  vec3 skyFrom(vec3 direction, float roughness) {
    float around = atan(-direction.z, -direction.x) / 6.2831853 + 0.5;
    float up = asin(clamp(direction.y, -1.0, 1.0)) / 3.1415927 + 0.5;
    vec3 stored = textureLod(uSky, vec2(around, up), roughness * 6.0).rgb;
    return stored * stored * uSkyTop;
  }
`

export const FRESNEL = `
  float fresnel(float facing, float base) {
    return base + (1.0 - base) * pow(1.0 - clamp(facing, 0.0, 1.0), 3.6);
  }
`

export const MIRROR = `
  uniform sampler2D uMirror;
  uniform mat4 uMirrorView;
  uniform float uMirrorOn;
  uniform float uMirrorPass;
  vec4 mirrorAt(vec3 place, vec2 wobble, float blur) {
    vec4 seen = uMirrorView * vec4(place, 1.0);
    vec2 at = seen.xy / seen.w * 0.5 + 0.5 + wobble;
    vec4 stored = textureLod(uMirror, at, blur);
    return vec4(min(stored.rgb * stored.rgb * 6.0, vec3(2.4)), stored.a);
  }
`

export const FOG = `
  uniform vec3 uFog;
  uniform vec2 uFogRange;
  vec3 applyFog(vec3 colour, float depth) {
    return mix(colour, uFog, smoothstep(uFogRange.x, uFogRange.y, depth) * 0.75);
  }
`

export const GRADE = `
  uniform float uExposure;
  vec3 grade(vec3 c) {
    if (uMirrorPass > 0.5) return sqrt(clamp(c / 6.0, 0.0, 1.0));
    c *= uExposure;
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
    float level = dot(c, vec3(0.25, 0.62, 0.13));
    c = mix(vec3(level), c, 1.04);
    c *= mix(vec3(0.90, 0.96, 1.10), vec3(1.05, 1.0, 0.93), smoothstep(0.12, 0.72, level));
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.2);
    float speck = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    return clamp(c + (speck - 0.5) / 255.0, 0.0, 1.0);
  }
`
