import { FOG, FRESNEL, GRADE, MIRROR, SKY } from './common'

export const moverShader = {
  vertex: `
    attribute vec4 color;
    varying vec3 vAlbedo;
    varying vec3 vNormal;
    varying vec3 vPlace;
    varying float vDepth;
    flat varying int vKind;
    void main() {
      vAlbedo = color.rgb * color.rgb;
      vKind = int(color.a * 255.0 / 16.0 + 0.5);
      vec4 world = modelMatrix * vec4(position, 1.0);
      vPlace = world.xyz;
      vNormal = mat3(modelMatrix) * normal;
      vec4 view = viewMatrix * world;
      vDepth = -view.z;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragment: `
    varying vec3 vAlbedo;
    varying vec3 vNormal;
    varying vec3 vPlace;
    varying float vDepth;
    flat varying int vKind;
    ${SKY}
    ${MIRROR}
    ${FRESNEL}
    ${FOG}
    ${GRADE}
    void main() {
      vec3 toEye = normalize(cameraPosition - vPlace);
      vec3 normal = normalize(vNormal);
      normal *= sign(dot(normal, toEye) + 0.00001);
      vec3 light = skyFrom(normal, 0.95) * 0.55;
      light += vec3(0.42, 0.50, 0.78) * max(dot(normal, normalize(vec3(-0.5, 0.75, 0.6))), 0.0) * 0.55;
      light += vec3(1.0, 0.62, 0.34) * max(dot(normal, normalize(vec3(0.7, 0.45, 0.2))), 0.0) * 0.45;
      light *= mix(0.55, 1.0, smoothstep(0.0, 1.1, vPlace.y));
      vec3 colour = vAlbedo * light;
      if (vKind == 8 || vKind == 9 || vKind == 5) {
        float amount = fresnel(dot(normal, toEye), vKind == 5 ? 0.3 : 0.06);
        colour = colour * (1.0 - amount) + skyFrom(reflect(-toEye, normal), vKind == 5 ? 0.4 : 0.12) * amount;
      }
      gl_FragColor = vec4(grade(applyFog(colour, vDepth)), 1.0);
    }
  `,
}
