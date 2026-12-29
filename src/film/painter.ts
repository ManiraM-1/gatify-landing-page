import { nearest, poseAt, shiftBetween, type Shift } from './camera'

const VERTEX = `#version 300 es
out vec2 at;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  at = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const COPY = `#version 300 es
precision highp float;
uniform sampler2D source;
in vec2 at;
out vec4 colour;
void main() {
  colour = texture(source, vec2(at.x, 1.0 - at.y));
}`

const LAYERS = `#version 300 es
precision highp float;
uniform sampler2D light, blue, red;
uniform bool paired, grey;
in vec2 at;
out vec4 colour;
void main() {
  vec2 p = vec2(at.x, 1.0 - at.y);
  float y = (texture(light, p).r * 255.0 - 16.0) / 219.0;
  if (grey) {
    colour = vec4(vec3(y), 1.0);
    return;
  }
  vec4 first = texture(blue, p);
  vec2 c = (vec2(first.r, paired ? first.g : texture(red, p).r) * 255.0 - 128.0) / 224.0;
  colour = vec4(y + 1.5748 * c.y, y - 0.1873 * c.x - 0.4681 * c.y, y + 1.8556 * c.x, 1.0);
}`

const MOVE = `#version 300 es
precision highp float;
uniform sampler2D before, after, beforeDepth, afterDepth;
uniform mat3 beforePlane, afterPlane;
uniform vec3 beforeMove, afterMove;
uniform float part, ratio;
uniform bool crisp;
in vec2 at;
out vec4 colour;

const float EDGE = 0.62;
const vec2 SIZE = vec2(1920.0, 1080.0);

vec3 trace(sampler2D depth, mat3 plane, vec3 move, out float nearness) {
  vec2 p = at;
  vec2 off = vec2(0.0);
  float s = 0.0;
  float w = 1.0;
  for (int i = 0; i < 4; i++) {
    s = textureLod(depth, p, 0.0).r;
    vec3 q = plane * vec3(p, 1.0) + move * s;
    w = q.z;
    off = q.xy / w - at;
    p -= off;
  }
  nearness = s / w;
  float miss = length(off * SIZE);
  vec2 rim = step(vec2(0.0), p) * step(p, vec2(1.0));
  return vec3(p, rim.x * rim.y * (1.0 - smoothstep(0.6, 3.0, miss)));
}

vec3 pick(sampler2D picture, vec2 p) {
  if (!crisp) return textureLod(picture, p, 0.0).rgb;
  vec2 size = vec2(textureSize(picture, 0));
  vec2 spot = p * size;
  vec2 base = floor(spot - 0.5) + 0.5;
  vec2 f = spot - base;
  vec2 g = 1.0 - f;
  float k = 0.5 + EDGE * pow(1.0 - abs(2.0 * part - 1.0), 0.45);
  vec2 w0 = -k * f * g * g;
  vec2 w1 = 1.0 + f * f * ((2.0 - k) * f + k - 3.0);
  vec2 w2 = 1.0 + g * g * ((2.0 - k) * g + k - 3.0);
  vec2 w3 = -k * g * f * f;
  vec2 w12 = w1 + w2;
  vec2 p0 = (base - 1.0) / size;
  vec2 p3 = (base + 2.0) / size;
  vec2 p12 = (base + w2 / w12) / size;
  vec4 sum = vec4(textureLod(picture, vec2(p12.x, p0.y), 0.0).rgb, 1.0) * (w12.x * w0.y);
  sum += vec4(textureLod(picture, vec2(p0.x, p12.y), 0.0).rgb, 1.0) * (w0.x * w12.y);
  sum += vec4(textureLod(picture, p12, 0.0).rgb, 1.0) * (w12.x * w12.y);
  sum += vec4(textureLod(picture, vec2(p3.x, p12.y), 0.0).rgb, 1.0) * (w3.x * w12.y);
  sum += vec4(textureLod(picture, vec2(p12.x, p3.y), 0.0).rgb, 1.0) * (w12.x * w3.y);
  return clamp(sum.rgb / sum.a, 0.0, 1.0);
}

void main() {
  float nearA, nearB;
  vec3 a = trace(beforeDepth, beforePlane, beforeMove, nearA);
  vec3 b = trace(afterDepth, afterPlane, afterMove, nearB);
  nearB *= ratio;
  float gap = (nearA - nearB) / max(max(nearA, nearB), 0.01);
  float wa = (1.0 - part) * (0.004 + a.z) * mix(1.0, 0.06, smoothstep(0.04, 0.12, -gap));
  float wb = part * (0.004 + b.z) * mix(1.0, 0.06, smoothstep(0.04, 0.12, gap));
  float share = wb / max(wa + wb, 1e-6);
  if (share < 0.002) colour = vec4(pick(before, a.xy), 1.0);
  else if (share > 0.998) colour = vec4(pick(after, b.xy), 1.0);
  else colour = vec4(mix(pick(before, a.xy), pick(after, b.xy), share), 1.0);
}`

export interface Held {
  index: number
  frame?: VideoFrame
  bytes?: Uint8Array
  layout?: PlaneLayout[]
  paired?: boolean
  width: number
  height: number
}

export interface Layer {
  index: number
  picture: WebGLTexture
}

type Program = { program: WebGLProgram; spot: (name: string) => WebGLUniformLocation | null }

export class Painter {
  readonly chip: string
  private readonly copy: Program
  private readonly layers: Program
  private readonly planes = new Map<string, WebGLTexture>()
  private readonly bins: Uint8Array[] = []
  private raw = false
  private readonly move: Program
  private readonly frame: WebGLFramebuffer
  private readonly bare: WebGLVertexArrayObject
  private rough: { texture: WebGLTexture; width: number; height: number } | null = null

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.copy = this.build(COPY)
    this.layers = this.build(LAYERS)
    this.move = this.build(MOVE)
    this.frame = gl.createFramebuffer()!
    this.bare = gl.createVertexArray()!
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    this.chip = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown')
  }

  private build(fragment: string): Program {
    const gl = this.gl
    const program = gl.createProgram()!
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!
      gl.shaderSource(shader, text)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('The film could not start on this graphics chip')
    const spots = new Map<string, WebGLUniformLocation | null>()
    return {
      program,
      spot: (name) => {
        if (!spots.has(name)) spots.set(name, gl.getUniformLocation(program, name))
        return spots.get(name)!
      },
    }
  }

  texture(width: number, height: number, grey = false, pair = false): WebGLTexture {
    const gl = this.gl
    const texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (pair) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, width, height, 0, gl.RG, gl.UNSIGNED_BYTE, null)
    else if (grey) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, null)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    return texture
  }

  get loading() {
    return this.raw ? 'layers' : 'direct'
  }

  private canUnpack(frame: VideoFrame) {
    return (frame.format === 'I420' || frame.format === 'NV12') && frame.colorSpace.fullRange !== true
  }

  async hold(frame: VideoFrame, raw = this.raw): Promise<Held> {
    const { width, height } = frame.visibleRect!
    const held: Held = { index: frame.timestamp, width, height }
    if (!raw || !this.canUnpack(frame)) return { ...held, frame }
    const size = frame.allocationSize()
    const spare = this.bins.findIndex((bin) => bin.length === size)
    const bytes = spare < 0 ? new Uint8Array(size) : this.bins.splice(spare, 1)[0]
    const layout = await frame.copyTo(bytes)
    const paired = frame.format === 'NV12'
    frame.close()
    return { ...held, bytes, layout, paired }
  }

  release(held: Held) {
    held.frame?.close()
    if (held.bytes && this.bins.length < 16) this.bins.push(held.bytes)
    held.frame = undefined
    held.bytes = undefined
  }

  private plane(slot: number, held: Held, i: number, width: number, height: number, pair: boolean) {
    const gl = this.gl
    const name = `${i}|${width}|${pair}`
    gl.activeTexture(gl.TEXTURE0 + slot)
    const known = this.planes.get(name)
    if (known) gl.bindTexture(gl.TEXTURE_2D, known)
    else this.planes.set(name, this.texture(width, height, true, pair))
    const { offset, stride } = held.layout![i]
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, pair ? stride / 2 : stride)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, pair ? gl.RG : gl.RED, gl.UNSIGNED_BYTE, held.bytes!, offset)
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0)
  }

  fill(texture: WebGLTexture, held: Held, grey = false) {
    const gl = this.gl
    if (held.frame) {
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, held.frame)
      return
    }
    const { width, height, paired } = held
    this.plane(0, held, 0, width, height, false)
    const light = this.planes.get(`0|${width}|false`)!
    for (const unit of [gl.TEXTURE1, gl.TEXTURE2]) {
      gl.activeTexture(unit)
      gl.bindTexture(gl.TEXTURE_2D, light)
    }
    if (!grey) {
      this.plane(1, held, 1, width / 2, height / 2, paired!)
      if (!paired) this.plane(2, held, 2, width / 2, height / 2, false)
    }
    this.target(texture, width, height)
    const { program, spot } = this.layers
    gl.useProgram(program)
    gl.bindVertexArray(this.bare)
    gl.uniform1i(spot('light'), 0)
    gl.uniform1i(spot('blue'), 1)
    gl.uniform1i(spot('red'), 2)
    gl.uniform1i(spot('paired'), paired ? 1 : 0)
    gl.uniform1i(spot('grey'), grey ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  async pickLoading(frame: VideoFrame, texture: WebGLTexture) {
    if (!this.canUnpack(frame)) return
    const spent = [Infinity, Infinity]
    for (let turn = 0; turn < 6; turn++) {
      const raw = turn % 2 === 1
      const copy = frame.clone()
      const begun = performance.now()
      const held = await this.hold(copy, raw)
      this.fill(texture, held)
      this.settle(texture)
      spent[turn % 2] = Math.min(spent[turn % 2], performance.now() - begun)
      this.release(held)
    }
    this.raw = spent[1] < spent[0]
  }

  private settle(texture: WebGLTexture) {
    const gl = this.gl
    this.target(texture, 1, 1)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
  }

  shrink(from: WebGLTexture, to: WebGLTexture, width: number, height: number) {
    this.target(to, width, height)
    this.stamp(from)
  }

  drop(texture: WebGLTexture) {
    this.gl.deleteTexture(texture)
  }

  private target(texture: WebGLTexture | null, width: number, height: number) {
    const gl = this.gl
    gl.bindFramebuffer(gl.FRAMEBUFFER, texture ? this.frame : null)
    if (texture) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, width, height)
  }

  private stamp(texture: WebGLTexture) {
    const gl = this.gl
    gl.useProgram(this.copy.program)
    gl.bindVertexArray(this.bare)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(this.copy.spot('source'), 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  draw(position: number, before: Layer, after: Layer, depths: WebGLTexture[], detail: number) {
    const gl = this.gl
    const { width, height } = gl.canvas
    const w = Math.round(width * detail)
    const h = Math.round(height * detail)
    if (detail < 1 && this.rough?.width !== w) {
      if (this.rough) this.drop(this.rough.texture)
      this.rough = { texture: this.texture(w, h), width: w, height: h }
    }
    this.target(detail < 1 ? this.rough!.texture : null, w, h)
    const { program, spot } = this.move
    gl.useProgram(program)
    gl.bindVertexArray(this.bare)
    const pose = poseAt(position)
    const sides: [string, Layer, Shift][] = [
      ['before', before, shiftBetween(before.index, pose)],
      ['after', after, shiftBetween(after.index, pose)],
    ]
    sides.forEach(([name, layer, shift], i) => {
      gl.activeTexture(gl.TEXTURE0 + i * 2)
      gl.bindTexture(gl.TEXTURE_2D, layer.picture)
      gl.uniform1i(spot(name), i * 2)
      gl.activeTexture(gl.TEXTURE1 + i * 2)
      gl.bindTexture(gl.TEXTURE_2D, depths[layer.index])
      gl.uniform1i(spot(`${name}Depth`), i * 2 + 1)
      gl.uniformMatrix3fv(spot(`${name}Plane`), false, shift.plane)
      gl.uniform3fv(spot(`${name}Move`), shift.depth)
    })
    gl.uniform1f(spot('part'), after.index === before.index ? 0 : (position - before.index) / (after.index - before.index))
    gl.uniform1f(spot('ratio'), nearest(before.index) / nearest(after.index))
    gl.uniform1i(spot('crisp'), detail < 1 ? 0 : 1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (detail < 1) {
      this.target(null, width, height)
      this.stamp(this.rough!.texture)
    }
  }
}
