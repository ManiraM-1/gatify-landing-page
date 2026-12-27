import { DoubleSide, MeshLambertMaterial } from 'three'

export const moverMaterial = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })

moverMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb;')
}
