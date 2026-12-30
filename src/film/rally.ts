import { across, poseAt, project, type Pose } from './camera'
import { COVER, FIRST_POST_KEY, outlines } from './posts'
import { Reel } from './reel'

const FPS = 30
const WIDTH = 1920
const HEIGHT = 1080
const SHEET = { width: 960, height: 864, column: 160, cover: 432 }
const FIGURES = [
  { top: 0, width: 160, height: 200 },
  { top: 200, width: 160, height: 200 },
  { top: 400, width: 32, height: 32 },
]
const GONE_AT = 172
const HERE_AT = 180
const BRIGHT_AT = 201
const DIMMING_AT = 290
const LEAVING_AT = 298
const LEFT_AT = 306
const DUSK = 0.42
const SWAP = 0.16

const share = (none: number, all: number, value: number) => Math.min(1, Math.max(0, (value - none) / (all - none)))

type Vector = [number, number, number]

export interface Places {
  views: number[]
  floor: number
  places: number[][]
  corners: number[][]
}

const VERTEX = `#version 300 es
uniform vec4 bounds;
out vec2 at;
void main() {
  at = mix(bounds.xy, bounds.zw, vec2(gl_VertexID & 1, gl_VertexID >> 1));
  gl_Position = vec4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.0, 1.0);
}`

const FIGURE = `#version 300 es
precision highp float;
uniform sampler2D sheet;
uniform mat3 firstUp, firstFlat, nextUp, nextFlat;
uniform vec4 firstTile, nextTile;
uniform vec2 size;
uniform vec4 view;
uniform float swap, foot, glow;
in vec2 at;
out vec4 colour;

vec4 take(vec4 tile, vec2 p) {
  vec2 inside = step(vec2(0.5), p) * step(p, size - 0.5);
  if (inside.x * inside.y == 0.0) return vec4(0.0);
  vec2 spot = (tile.zw + p) / vec2(${SHEET.width}.0, ${SHEET.height}.0);
  vec3 tone = textureLod(sheet, spot, 0.0).rgb;
  float seen = textureLod(sheet, spot + vec2(0.0, ${SHEET.cover}.0 / ${SHEET.height}.0), 0.0).g;
  seen = max(0.0, (seen - 0.02) / 0.98);
  return vec4(min(tone, vec3(seen * 1.3)), seen);
}

vec4 figure(mat3 up, mat3 lying, vec4 tile, vec3 aim) {
  vec3 q = (at.y > foot ? lying : up) * aim;
  return take(tile, q.xy / q.z * vec2(${WIDTH}.0, ${HEIGHT}.0) - tile.xy);
}

void main() {
  vec3 aim = vec3(view.xy + at * view.zw, 1.0);
  vec4 seen = figure(firstUp, firstFlat, firstTile, aim);
  if (swap > 0.0) seen = mix(seen, figure(nextUp, nextFlat, nextTile, aim), swap);
  colour = vec4(seen.rgb * glow, seen.a);
}`

const HIDE = `#version 300 es
precision highp float;
uniform vec2 pixels;
in vec2 at;
out vec4 colour;
${COVER}
void main() {
  colour = vec4(0.0, 0.0, 0.0, cover(at * pixels));
}`

type Program = { program: WebGLProgram; spot: (name: string) => WebGLUniformLocation | null }

function build(gl: WebGL2RenderingContext, fragment: string): Program {
  const program = gl.createProgram()!
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, text)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('The players could not start on this graphics chip')
  const spots = new Map<string, WebGLUniformLocation | null>()
  return {
    program,
    spot: (name) => {
      if (!spots.has(name)) spots.set(name, gl.getUniformLocation(program, name))
      return spots.get(name)!
    },
  }
}

export class Rally {
  private readonly gl: WebGL2RenderingContext
  private readonly figure: Program
  private readonly hide: Program
  private readonly sheet: WebGLTexture
  private poses: Pose[] = []
  private reel: Reel | null = null
  private data: Places = { views: [], floor: 0, places: [], corners: [] }
  private clock = 0
  private drawn = -1
  private painted = ''
  private lost = false

  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
    if (!gl) throw new Error('This browser has no WebGL 2')
    this.gl = gl
    this.figure = build(gl, FIGURE)
    this.hide = build(gl, HIDE)
    this.sheet = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.sheet)
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
    for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR)
    gl.bindVertexArray(gl.createVertexArray())
    gl.enable(gl.BLEND)
    canvas.addEventListener('webglcontextlost', this.stop)
  }

  static on(canvas: HTMLCanvasElement): Rally | undefined {
    try {
      return new Rally(canvas)
    } catch {
      return undefined
    }
  }

  async load(film: string, places: string) {
    const [reel, data] = await Promise.all([Reel.load(film, true), fetch(places).then((reply) => reply.json() as Promise<Places>)])
    if (this.lost) return reel.close()
    this.data = data
    this.poses = data.views.map(poseAt)
    this.reel = reel
    reel.play(0)
  }

  private readonly stop = () => {
    this.lost = true
  }

  private show(wanted: number) {
    const shot = this.reel?.play(wanted)
    if (!shot || shot.index === this.drawn) return
    this.drawn = shot.index
    const gl = this.gl
    gl.bindTexture(gl.TEXTURE_2D, this.sheet)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shot.picture)
  }

  private nearest(position: number): [number, number, number] {
    const { views } = this.data
    if (position <= views[0]) return [0, 0, 0]
    const next = views.findIndex((at) => at >= position)
    if (next < 0) return [views.length - 1, views.length - 1, 0]
    const part = (position - views[next - 1]) / (views[next] - views[next - 1])
    const swap = Math.min(1, Math.max(0, (part - 0.5) / SWAP + 0.5))
    return swap === 0 ? [next - 1, next - 1, 0] : swap === 1 ? [next, next, 0] : [next - 1, next, swap]
  }

  private paint(position: number, wide: number, down: number) {
    const name = `${this.drawn}|${position}|${wide}|${down}`
    if (name === this.painted) return
    this.painted = name
    const { gl, canvas, data } = this
    const scale = Math.max(wide / WIDTH, down / HEIGHT)
    const width = Math.min(WIDTH, Math.round(wide / scale))
    const height = Math.min(HEIGHT, Math.round(down / scale))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const view = [Math.floor((WIDTH - width) / 2) / WIDTH, Math.floor((HEIGHT - height) / 2) / HEIGHT, width / WIDTH, height / HEIGHT]
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const place = this.drawn % this.data.places.length
    const pose = poseAt(position)
    const [first, next, swap] = this.nearest(position)
    const { program, spot } = this.figure
    gl.useProgram(program)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform4f(spot('view'), view[0], view[1], view[2], view[3])
    gl.uniform1f(spot('swap'), swap)
    const rise = share(GONE_AT, BRIGHT_AT, position) * share(LEFT_AT, DIMMING_AT, position)
    gl.uniform1f(spot('glow'), DUSK + (1 - DUSK) * rise * rise * (3 - 2 * rise))
    const figures = FIGURES.map((shape, i) => {
      const centre = data.places[place].slice(i * 3, i * 3 + 3) as Vector
      return { ...shape, i, centre, away: project(pose, centre)[2] }
    }).sort((a, b) => b.away - a.away)
    for (const { i, top, width: w, height: h, centre, away } of figures) {
      const toward = [pose.eye[0] - centre[0], pose.eye[1] - centre[1], 0] as Vector
      const ground = [centre[0], centre[1], data.floor] as Vector
      const bird = i === 2
      for (const [side, k] of [['first', first], ['next', next]] as const) {
        const there = this.poses[k]
        gl.uniformMatrix3fv(spot(`${side}Up`), false, across(pose, there, centre, toward))
        gl.uniformMatrix3fv(spot(`${side}Flat`), false, across(pose, there, ground, [0, 0, 1]))
        const corner = data.corners[place].slice((k * 3 + i) * 2, (k * 3 + i) * 2 + 2)
        gl.uniform4f(spot(`${side}Tile`), corner[0], corner[1], k * SHEET.column, top)
      }
      const toView = ([u, v]: number[]) => [(u - view[0]) / view[2], (v - view[1]) / view[3]]
      const middle = toView(project(pose, centre))
      gl.uniform1f(spot('foot'), bird ? 2 : toView(project(pose, ground))[1])
      gl.uniform2f(spot('size'), w, h)
      const there = this.poses[first]
      const grow = ((project(there, centre)[2] / away) * pose.zoom) / there.zoom
      const reach = [((w / 2) * grow * 1.12 + 6) / width, ((h / 2) * grow * 1.12 + 6) / height]
      gl.uniform4f(spot('bounds'), middle[0] - reach[0], middle[1] - reach[1], middle[0] + reach[0], middle[1] + reach[1])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.useProgram(this.hide.program)
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform2f(this.hide.spot('pixels'), width, height)
    for (const { from, bounds, sides } of outlines(pose, view, width, height)) {
      if (from !== FIRST_POST_KEY) continue
      gl.uniform3fv(this.hide.spot('sides[0]'), sides)
      gl.uniform4f(this.hide.spot('bounds'), bounds[0] / width, bounds[1] / height, bounds[2] / width, bounds[3] / height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
  }

  tick(position: number, lit: number, delta: number, wide: number, high: number) {
    const seen = this.lost ? 0 : lit * share(GONE_AT, HERE_AT, position) * share(LEFT_AT, LEAVING_AT, position)
    if (seen > 0) {
      this.clock += delta
      this.show(Math.floor(this.clock * FPS))
      if (this.drawn >= 0) this.paint(position, wide, high)
    } else if (lit === 0 && this.clock > 0) {
      this.clock = 0
      this.drawn = -1
      this.reel?.play(0)
    }
    this.canvas.style.opacity = String(this.drawn < 0 ? 0 : seen)
  }

  close() {
    this.canvas.removeEventListener('webglcontextlost', this.stop)
    this.lost = true
    this.gl.deleteTexture(this.sheet)
    this.reel?.close()
  }
}
