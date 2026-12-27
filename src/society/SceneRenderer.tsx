import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  DepthTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from 'three'
import { NOT_MIRRORED } from './materials'
import type { Quality } from './quality'
import { joinShader, softenShader } from './shaders/finish'
import { focusUniforms, sharedUniforms } from './uniforms'

const GROUND = 0.12
const FLIP = new Matrix4().makeTranslation(0, GROUND * 2, 0).multiply(new Matrix4().makeScale(1, -1, 1))

function createPasses() {
  const sharp = new WebGLRenderTarget(4, 4, { samples: 4, depthTexture: new DepthTexture(4, 4) })
  const softA = new WebGLRenderTarget(4, 4, { depthBuffer: false })
  const softB = new WebGLRenderTarget(4, 4, { depthBuffer: false })
  const mirror = new WebGLRenderTarget(4, 4, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter })
  const uniforms = {
    ...focusUniforms,
    uSharp: { value: sharp.texture },
    uDepth: { value: sharp.depthTexture },
    uLens: { value: new Vector2(20, 900) },
    uSoft: { value: softB.texture },
    uStep: { value: new Vector2() },
  }
  const pass = (shader: { vertex: string; fragment: string }) =>
    new ShaderMaterial({ vertexShader: shader.vertex, fragmentShader: shader.fragment, uniforms, depthTest: false, depthWrite: false, blending: NoBlending })
  const soften = pass(softenShader)
  const join = pass(joinShader)
  const screen = new Mesh(new PlaneGeometry(2, 2), soften)
  screen.frustumCulled = false
  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const below = new PerspectiveCamera()
  below.matrixAutoUpdate = false
  below.matrixWorldAutoUpdate = false
  return { sharp, softA, softB, mirror, uniforms, soften, join, screen, flat, below }
}

export function SceneRenderer({ quality }: { quality: Quality }) {
  const camera = useThree((state) => state.camera)
  const passes = useMemo(createPasses, [])
  const frame = useRef(0)
  const pixels = useMemo(() => new Vector2(), [])

  useEffect(() => {
    camera.layers.enable(NOT_MIRRORED)
  }, [camera])

  useEffect(
    () => () => {
      passes.sharp.dispose()
      passes.softA.dispose()
      passes.softB.dispose()
      passes.mirror.dispose()
      passes.soften.dispose()
      passes.join.dispose()
    },
    [passes],
  )

  useFrame(({ gl, scene, camera }) => {
    const { sharp, softA, softB, mirror, uniforms, soften, join, screen, flat, below } = passes
    const view = camera as PerspectiveCamera
    gl.getDrawingBufferSize(pixels)
    const { x: width, y: height } = pixels
    gl.domElement.dataset.quality = quality.name
    frame.current += 1

    sharedUniforms.uMirrorOn.value = quality.mirror > 0 ? 1 : 0
    if (quality.mirror > 0 && (frame.current === 1 || frame.current % quality.mirrorEvery === 0)) {
      mirror.setSize(Math.round(width * quality.mirror), Math.round(height * quality.mirror))
      below.projectionMatrix.copy(view.projectionMatrix)
      below.projectionMatrixInverse.copy(view.projectionMatrixInverse)
      below.matrixWorld.multiplyMatrices(FLIP, view.matrixWorld)
      below.matrixWorldInverse.multiplyMatrices(view.matrixWorldInverse, FLIP)
      sharedUniforms.uMirrorView.value.multiplyMatrices(below.projectionMatrix, below.matrixWorldInverse)
      sharedUniforms.uMirror.value = null
      sharedUniforms.uMirrorPass.value = 1
      gl.setRenderTarget(mirror)
      gl.clear()
      gl.render(scene, below)
      sharedUniforms.uMirrorPass.value = 0
      sharedUniforms.uMirror.value = mirror.texture
    }

    if (!quality.blur) {
      gl.setRenderTarget(null)
      gl.render(scene, view)
      return
    }

    sharp.setSize(width, height)
    softA.setSize(Math.round(width / 3), Math.round(height / 3))
    softB.setSize(softA.width, softA.height)
    gl.setRenderTarget(sharp)
    gl.clear()
    gl.render(scene, view)

    const reach = height * 0.0075
    screen.material = soften
    uniforms.uSharp.value = sharp.texture
    uniforms.uStep.value.set(reach / width, reach / height)
    gl.setRenderTarget(softA)
    gl.render(screen, flat)
    uniforms.uSharp.value = softA.texture
    uniforms.uStep.value.set((reach * 0.6) / width, (reach * 0.6) / height)
    gl.setRenderTarget(softB)
    gl.render(screen, flat)
    uniforms.uSharp.value = sharp.texture
    screen.material = join
    gl.setRenderTarget(null)
    gl.render(screen, flat)
  }, 1)

  return null
}
