import { poseAt, shiftFrom, type Key, type Shift } from './camera'
import type { FilmPart } from './messages'

const VERTEX = `#version 300 es
out vec2 at;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  at = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const SPLIT = `#version 300 es
precision highp float;
uniform sampler2D source;
uniform int want;
in vec2 at;
out vec4 value;
void main() {
  vec3 c = texture(source, vec2(at.x, 1.0 - at.y)).rgb;
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
  if (want == 0) value = vec4((16.0 + 219.0 * y) / 255.0);
  else value = vec4((128.0 + 224.0 * vec2((c.b - y) / 1.8556, (c.r - y) / 1.5748)) / 255.0, 0.0, 1.0);
}`

const BOUNDS = `#version 300 es
precision highp float;
uniform sampler2D depth;
in vec2 at;
out vec4 value;
const ivec2 TILE = ivec2(8, 9);
void main() {
  ivec2 tile = ivec2(gl_FragCoord.xy);
  ivec2 from = max((tile - 2) * TILE, ivec2(0));
  ivec2 to = min((tile + 3) * TILE, textureSize(depth, 0));
  vec2 range = vec2(0.0, 1.0);
  for (int y = from.y; y < to.y; y++) {
    for (int x = from.x; x < to.x; x++) {
      float s = texelFetch(depth, ivec2(x, y), 0).r;
      range = vec2(max(range.x, s), min(range.y, s));
    }
  }
  value = vec4(range, 0.0, 1.0);
}`

const LOOK = (side: string) => `
vec3 ${side}Look(vec2 p) {
  bool shines = lit > 0.0 && within(${side}LitArea, p);
  vec3 shining = vec3(0.0);
  if (shines) {
    shining = pick(${side}Lit, ${side}LitTint, (p - ${side}LitArea.xy) / ${side}LitArea.zw, ${side}LitArea.zw * SIZE);
    if (lit == 1.0) return shining;
  }
  vec3 plain = within(${side}OtherArea, p)
    ? pick(${side}Other, ${side}OtherTint, (p - ${side}OtherArea.xy) / ${side}OtherArea.zw, ${side}OtherArea.zw * SIZE)
    : pick(${side}Light, ${side}Tint, p, SIZE);
  return shines ? mix(plain, shining, lit) : plain;
}`

const MOVE = `#version 300 es
precision highp float;
uniform sampler2D beforeLight, beforeTint, beforeDepth, beforeBounds, afterLight, afterTint, afterDepth, afterBounds;
uniform sampler2D beforeOther, beforeOtherTint, beforeLit, beforeLitTint, afterOther, afterOtherTint, afterLit, afterLitTint;
uniform vec4 beforeOtherArea, beforeLitArea, afterOtherArea, afterLitArea;
uniform float lit;
uniform mat3 beforePlane, afterPlane;
uniform vec3 beforeMove, afterMove;
uniform float part, ratio;
uniform vec4 view;
in vec2 at;
out vec4 colour;
vec2 aim;

const float EDGE = 0.95;
const vec2 SIZE = vec2(1920.0, 1080.0);
const vec2 CELLS = vec2(960.0, 540.0);
const float STEPS = 24.0;

vec2 spread(vec2 stored) {
  return clamp((stored * 255.0 - 16.0) / 219.0, 0.0, 1.0);
}

float cell(sampler2D depth, vec2 p) {
  return spread(texelFetch(depth, ivec2(clamp(p, vec2(0.0), vec2(0.99999)) * CELLS), 0).rr).x;
}

vec4 find(sampler2D depth, sampler2D bounds, mat3 plane, vec3 move) {
  vec3 base = plane * vec3(aim, 1.0);
  vec3 q = base + move * spread(textureLod(depth, aim, 0.0).rr).x;
  vec2 range = spread(textureLod(bounds, q.xy / q.z, 0.0).rg) * q.z;
  float close = range.x * 1.01 + 0.004;
  float far = max(range.y * 0.99 - 0.004, 0.0);
  vec3 first = base + move * close;
  vec3 last = base + move * far;
  float steps = clamp(ceil(length((first.xy / first.z - last.xy / last.z) * CELLS)), 1.0, STEPS);
  float stride = (close - far) / steps;
  float slack = stride * 1.5 + 0.008;
  float s = far;
  float trust = 0.02;
  for (float i = 1.0; i <= steps; i += 1.0) {
    float guess = close - stride * i;
    q = base + move * guess;
    float gap = cell(depth, q.xy / q.z) - guess / q.z;
    if (gap >= -0.002 && gap < stride * 1.5 / q.z + 0.008) {
      s = guess;
      trust = 1.0;
      break;
    }
  }
  for (int i = 0; i < 2; i++) {
    q = base + move * s;
    float seen = spread(textureLod(depth, q.xy / q.z, 0.0).rr).x * q.z;
    if (abs(seen - s) < slack) s = seen;
  }
  q = base + move * s;
  vec2 p = q.xy / q.z;
  float here = s / q.z;
  vec2 corner = (floor(p * CELLS - 0.5) + 0.5) / CELLS;
  vec2 next = 1.0 / CELLS;
  float front = max(
    max(cell(depth, corner), cell(depth, corner + vec2(next.x, 0.0))),
    max(cell(depth, corner + vec2(0.0, next.y)), cell(depth, corner + next))
  );
  trust *= 1.0 - 0.9 * smoothstep(0.01, 0.03, abs(cell(depth, p) - here));
  trust *= 1.0 - 0.97 * smoothstep(0.03, 0.1, (front - here) / max(front, 0.004));
  vec2 rim = step(vec2(0.0), p) * step(p, vec2(1.0));
  return vec4(p, trust * rim.x * rim.y, s);
}

vec3 pick(sampler2D light, sampler2D tint, vec2 p, vec2 size) {
  vec2 spot = p * size;
  vec2 base = floor(spot - 0.5) + 0.5;
  vec2 f = spot - base;
  vec2 g = 1.0 - f;
  float k = EDGE + 0.12 * (1.0 - abs(2.0 * part - 1.0));
  vec2 w0 = -k * f * g * g;
  vec2 w1 = 1.0 + f * f * ((2.0 - k) * f + k - 3.0);
  vec2 w2 = 1.0 + g * g * ((2.0 - k) * g + k - 3.0);
  vec2 w3 = -k * g * f * f;
  vec2 w12 = w1 + w2;
  vec2 p0 = (base - 1.0) / size;
  vec2 p3 = (base + 2.0) / size;
  vec2 p12 = (base + w2 / w12) / size;
  vec2 sum = vec2(textureLod(light, vec2(p12.x, p0.y), 0.0).r, 1.0) * (w12.x * w0.y);
  sum += vec2(textureLod(light, vec2(p0.x, p12.y), 0.0).r, 1.0) * (w0.x * w12.y);
  sum += vec2(textureLod(light, p12, 0.0).r, 1.0) * (w12.x * w12.y);
  sum += vec2(textureLod(light, vec2(p3.x, p12.y), 0.0).r, 1.0) * (w3.x * w12.y);
  sum += vec2(textureLod(light, vec2(p12.x, p3.y), 0.0).r, 1.0) * (w12.x * w3.y);
  return vec3(sum.x / sum.y, textureLod(tint, p, 0.0).rg);
}

bool within(vec4 area, vec2 p) {
  vec2 inside = step(area.xy, p) * step(p, area.xy + area.zw);
  return area.z > 0.0 && inside.x * inside.y > 0.0;
}

${LOOK('before')}
${LOOK('after')}
void main() {
  aim = view.xy + at * view.zw;
  vec4 a = find(beforeDepth, beforeBounds, beforePlane, beforeMove);
  vec4 b = find(afterDepth, afterBounds, afterPlane, afterMove);
  float nearA = a.w;
  float nearB = b.w * ratio;
  float gap = (nearA - nearB) / max(max(nearA, nearB), 0.01);
  float wa = (1.0 - part) * (0.004 + a.z) * (1.0 - 0.94 * smoothstep(0.04, 0.12, -gap));
  float wb = part * (0.004 + b.z) * (1.0 - 0.94 * smoothstep(0.04, 0.12, gap));
  float share = wb / max(wa + wb, 1e-6);
  vec3 seen;
  if (share < 0.002) seen = beforeLook(a.xy);
  else if (share > 0.998) seen = afterLook(b.xy);
  else seen = mix(beforeLook(a.xy), afterLook(b.xy), share);
  float y = (seen.x * 255.0 - 16.0) / 219.0;
  vec2 c = (seen.yz * 255.0 - 128.0) / 224.0;
  colour = vec4(y + 1.5748 * c.y, y - 0.1873 * c.x - 0.4681 * c.y, y + 1.8556 * c.x, 1.0);
}`

const WIDTH = 1920
const HEIGHT = 1080
const NOWHERE = [0, 0, 0, 0]

type Program = { program: WebGLProgram; spot: (name: string) => WebGLUniformLocation | null }

interface Plane {
  texture: WebGLTexture
  width: number
  height: number
  bytes: number
}

export interface Depth {
  cells: Plane
  bounds: Plane
}

export interface Picture {
  area: [number, number, number, number]
  light: Plane
  tint: Plane
}

export interface Side {
  key: Key
  whole: Picture
  other?: Picture
  lit?: Picture
  depth: Depth
}

export class Painter {
  readonly chip: string
  uploads = 0
  held = 0
  private view = [0, 0, 1, 1]
  private readonly split: Program
  private readonly edges: Program
  private readonly move: Program
  private readonly frame: WebGLFramebuffer
  private readonly bare: WebGLVertexArrayObject
  private readonly blocks: EXT_texture_compression_rgtc | null
  private whole: WebGLTexture | null = null

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.split = this.build(SPLIT)
    this.edges = this.build(BOUNDS)
    this.move = this.build(MOVE)
    this.frame = gl.createFramebuffer()!
    this.bare = gl.createVertexArray()!
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    this.blocks = gl.getExtension('EXT_texture_compression_rgtc')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    this.chip = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown')
  }

  get packs() {
    return this.blocks !== null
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

  private smooth() {
    const gl = this.gl
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }

  private plane(width: number, height: number, channels: 1 | 2, packed = false): Plane {
    const gl = this.gl
    const texture = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    const tight = this.blocks && (channels === 2 ? this.blocks.COMPRESSED_RED_GREEN_RGTC2_EXT : this.blocks.COMPRESSED_RED_RGTC1_EXT)
    const loose = channels === 2 ? gl.RG8 : gl.R8
    gl.texStorage2D(gl.TEXTURE_2D, 1, packed && tight ? tight : loose, width, height)
    this.smooth()
    const bytes = (width * height * channels) / (packed ? 2 : 1)
    this.held += bytes
    return { texture, width, height, bytes }
  }

  drop({ texture, bytes }: Plane) {
    this.gl.deleteTexture(texture)
    this.held -= bytes
  }

  tidy() {
    if (this.whole) this.gl.deleteTexture(this.whole)
    this.whole = null
  }

  private send(plane: Plane, bytes: Uint8Array, channels: 1 | 2, packed: boolean) {
    const gl = this.gl
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, plane.texture)
    if (packed) {
      const format = channels === 2 ? this.blocks!.COMPRESSED_RED_GREEN_RGTC2_EXT : this.blocks!.COMPRESSED_RED_RGTC1_EXT
      gl.compressedTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, plane.width, plane.height, format, bytes)
    } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, plane.width, plane.height, channels === 2 ? gl.RG : gl.RED, gl.UNSIGNED_BYTE, bytes)
    this.uploads += 1
  }

  private sendWhole(frame: VideoFrame) {
    const gl = this.gl
    gl.activeTexture(gl.TEXTURE0)
    if (!this.whole) {
      this.whole = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, this.whole)
      this.smooth()
    } else gl.bindTexture(gl.TEXTURE_2D, this.whole)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame)
    this.uploads += 1
  }

  private into(plane: Plane | null, { program }: Program, textures: WebGLTexture[]) {
    const gl = this.gl
    textures.forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, texture)
    })
    gl.bindFramebuffer(gl.FRAMEBUFFER, plane ? this.frame : null)
    if (plane) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, plane.texture, 0)
    gl.viewport(0, 0, plane?.width ?? gl.canvas.width, plane?.height ?? gl.canvas.height)
    gl.useProgram(program)
    gl.bindVertexArray(this.bare)
  }

  private derive(plane: Plane, want: number) {
    const gl = this.gl
    this.into(plane, this.split, [this.whole!])
    gl.uniform1i(this.split.spot('source'), 0)
    gl.uniform1i(this.split.spot('want'), want)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  keepPicture({ width, height, frame, packed, light: bright, tint: colour }: FilmPart, place: number[]): Picture {
    const [x, y] = place
    const area: Picture['area'] = [x / WIDTH, y / HEIGHT, width / WIDTH, height / HEIGHT]
    const light = this.plane(width, height, 1, packed)
    const tint = this.plane(width / 2, height / 2, 2, packed)
    if (frame) {
      this.sendWhole(frame)
      frame.close()
      this.derive(light, 0)
      this.derive(tint, 1)
    } else {
      this.send(light, bright!, 1, packed)
      this.send(tint, colour!, 2, packed)
    }
    return { area, light, tint }
  }

  keepDepth({ width, height, frame, light }: FilmPart): Depth {
    const gl = this.gl
    const cells = this.plane(width, height, 1)
    if (frame) {
      this.sendWhole(frame)
      frame.close()
      this.derive(cells, 0)
    } else this.send(cells, light!, 1, false)
    const bounds = this.plane(width / 8, height / 9, 2)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    this.into(bounds, this.edges, [cells.texture])
    gl.uniform1i(this.edges.spot('depth'), 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return { cells, bounds }
  }

  fit(width: number, height: number) {
    const canvas = this.gl.canvas
    const scale = Math.max(width / WIDTH, height / HEIGHT)
    const wide = Math.min(WIDTH, Math.round(width / scale))
    const high = Math.min(HEIGHT, Math.round(height / scale))
    if (canvas.width !== wide) canvas.width = wide
    if (canvas.height !== high) canvas.height = high
    this.view = [Math.floor((WIDTH - wide) / 2) / WIDTH, Math.floor((HEIGHT - high) / 2) / HEIGHT, wide / WIDTH, high / HEIGHT]
  }

  draw(position: number, before: Side, after: Side, lit: number) {
    const gl = this.gl
    const pose = poseAt(position)
    const { spot } = this.move
    const sides: [string, Side, Shift][] = [
      ['before', before, shiftFrom(pose, before.key)],
      ['after', after, shiftFrom(pose, after.key)],
    ]
    const planes: WebGLTexture[] = []
    const use = (name: string, plane: Plane) => {
      gl.uniform1i(spot(name), planes.length)
      planes.push(plane.texture)
    }
    gl.useProgram(this.move.program)
    for (const [name, { whole, other, lit: shining, depth }, shift] of sides) {
      use(`${name}Light`, whole.light)
      use(`${name}Tint`, whole.tint)
      use(`${name}Depth`, depth.cells)
      use(`${name}Bounds`, depth.bounds)
      use(`${name}Other`, (other ?? whole).light)
      use(`${name}OtherTint`, (other ?? whole).tint)
      use(`${name}Lit`, (shining ?? whole).light)
      use(`${name}LitTint`, (shining ?? whole).tint)
      gl.uniform4fv(spot(`${name}OtherArea`), other?.area ?? NOWHERE)
      gl.uniform4fv(spot(`${name}LitArea`), shining?.area ?? NOWHERE)
      gl.uniformMatrix3fv(spot(`${name}Plane`), false, shift.plane)
      gl.uniform3fv(spot(`${name}Move`), shift.depth)
    }
    this.into(null, this.move, planes)
    gl.uniform1f(spot('lit'), lit)
    const gap = after.key.at - before.key.at
    gl.uniform1f(spot('part'), gap > 0 ? (position - before.key.at) / gap : 0)
    gl.uniform4f(spot('view'), this.view[0], this.view[1], this.view[2], this.view[3])
    gl.uniform1f(spot('ratio'), before.key.near / after.key.near)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
