import { CODEC } from './ivf'
import { LAST } from './camera'
import { Painter, type Held, type Layer } from './painter'

const GROUP = 12
const REACH = 13
const AHEAD = 9
const BEHIND = 6
const SPARE = 30
const WAITING = 14
const LIGHT_EVERY = 2
const LIGHT = { width: 960, height: 540 }
const FULL = { width: 1920, height: 1080 }
const FILLS = 2
const NEARBY = 2
const EASY = 300
const HURRY = 0.9
const SETTLED = 8
const DETAILS = [1, 0.75, 0.5, 0.35]

type Taker = (index: number, frame: VideoFrame) => unknown

class Decoding {
  private readonly decoder: VideoDecoder
  left = 0

  constructor(
    private readonly frames: Uint8Array[],
    take: Taker,
    fail: () => void,
  ) {
    this.decoder = new VideoDecoder({
      output: (frame) => {
        this.left -= 1
        take(frame.timestamp, frame)
      },
      error: fail,
    })
    this.decoder.configure({ codec: CODEC, optimizeForLatency: true })
  }

  group(number: number) {
    const first = number * GROUP
    const last = Math.min(this.frames.length, first + GROUP)
    for (let i = first; i < last; i++) {
      this.decoder.decode(new EncodedVideoChunk({ type: i === first ? 'key' : 'delta', timestamp: i, data: this.frames[i] }))
    }
    this.left += last - first
    this.decoder.flush().catch(() => undefined)
  }

  close() {
    if (this.decoder.state !== 'closed') this.decoder.close()
  }
}

export interface Drawn {
  position: number
  light: boolean
}

export class Glide {
  detail = 0
  broken = false
  private readonly painter: Painter
  private readonly colours: Decoding
  private readonly distances: Decoding
  private readonly full = new Map<number, WebGLTexture>()
  private readonly spare: WebGLTexture[] = []
  private readonly light = new Map<number, WebGLTexture>()
  private readonly depths: WebGLTexture[] = []
  private readonly scratch: WebGLTexture
  private readonly queue: Held[] = []
  private copying = 0
  private picked: Promise<void> | null = null
  private readonly asked = new Map<number, number>()
  private readonly groups: number
  private drawn = ''
  private near = 0
  private speed = 0
  private turn = 0
  private strain = 0
  private easy = 0
  private falls = 0
  private rest = 99

  constructor(
    private readonly canvas: HTMLCanvasElement,
    colours: Uint8Array[],
    distances: Uint8Array[],
  ) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('This browser has no WebGL 2')
    canvas.addEventListener('webglcontextlost', this.fail)
    this.painter = new Painter(gl)
    this.scratch = this.painter.texture(LIGHT.width, LIGHT.height)
    this.groups = Math.ceil(colours.length / GROUP)
    this.colours = new Decoding(colours, this.takeColour, this.fail)
    this.distances = new Decoding(distances, this.takeDistance, this.fail)
    for (let i = 0; i < Math.ceil(distances.length / GROUP); i++) this.distances.group(i)
  }

  get chip() {
    return `${this.painter.chip}, ${this.painter.loading}`
  }

  get sharpness() {
    return DETAILS[this.detail]
  }

  get ready() {
    return !this.broken && this.light.size > LAST / LIGHT_EVERY && this.depths.filter(Boolean).length > LAST
  }

  private readonly fail = () => {
    this.broken = true
  }

  private readonly takeDistance: Taker = async (index, frame) => {
    this.picked ??= this.painter.pickLoading(frame, this.scratch)
    await this.picked
    const held = await this.painter.hold(frame)
    if (!this.broken) {
      this.depths[index] = this.painter.texture(LIGHT.width, LIGHT.height, true)
      if (held.frame) {
        this.painter.fill(this.scratch, held)
        this.painter.shrink(this.scratch, this.depths[index], LIGHT.width, LIGHT.height)
      } else this.painter.fill(this.depths[index], held, true)
    }
    this.painter.release(held)
  }

  private readonly takeColour: Taker = async (index, frame) => {
    if (this.broken || !(this.wanted(index) || this.learns(index))) return frame.close()
    this.copying += 1
    await this.picked
    const held = await this.painter.hold(frame)
    this.copying -= 1
    if (this.broken) this.painter.release(held)
    else this.queue.push(held)
  }

  private wanted(index: number) {
    return this.speed < HURRY && Math.abs(index - this.near) <= REACH && !this.full.has(index)
  }

  private learns(index: number) {
    return (index % LIGHT_EVERY === 0 || index === LAST) && !this.light.has(index)
  }

  private room(): WebGLTexture {
    const kept = this.spare.pop()
    if (kept) return kept
    if (this.full.size < SPARE) return this.painter.texture(FULL.width, FULL.height)
    const farthest = [...this.full.keys()].reduce((far, index) => (Math.abs(index - this.near) > Math.abs(far - this.near) ? index : far))
    const texture = this.full.get(farthest)!
    this.full.delete(farthest)
    return texture
  }

  private unpack() {
    this.queue.sort((a, b) => Math.abs(a.index - this.near) - Math.abs(b.index - this.near))
    const most = this.speed > 0.4 || !this.ready ? FILLS : 1
    for (let done = 0; done < most && this.queue.length > 0; ) {
      const held = this.queue.shift()!
      const { index } = held
      const learn = this.learns(index)
      if (learn || this.wanted(index)) {
        const texture = this.room()
        this.painter.fill(texture, held)
        if (learn) {
          this.light.set(index, this.painter.texture(LIGHT.width, LIGHT.height))
          this.painter.shrink(texture, this.light.get(index)!, LIGHT.width, LIGHT.height)
        }
        if (this.wanted(index)) this.full.set(index, texture)
        else this.spare.push(texture)
        done += 1
      }
      this.painter.release(held)
    }
  }

  private missing(group: number, heading: number) {
    const below = heading < 0 ? AHEAD : BEHIND
    const above = heading < 0 ? BEHIND : AHEAD
    const first = Math.max(group * GROUP, Math.ceil(this.near - below))
    const last = Math.min(LAST, group * GROUP + GROUP - 1, Math.floor(this.near + above))
    for (let i = first; i <= last; i++) if (!this.full.has(i) && !this.queue.some((waiting) => waiting.index === i)) return true
    return false
  }

  private unlearned(recent: (group: number) => boolean) {
    for (let i = 0; i <= LAST; i += 1) {
      const group = Math.floor(i / GROUP)
      if (this.learns(i) && !recent(group) && !this.queue.some((waiting) => waiting.index === i)) return group
    }
    return undefined
  }

  private feed(heading: number) {
    if (this.copying > 0 || this.colours.left > WAITING - GROUP || this.queue.length > GROUP) return
    const here = Math.floor(this.near / GROUP)
    const recent = (group: number) => this.turn - (this.asked.get(group) ?? -99) < 8
    const needed = this.speed > HURRY ? undefined : [here, here + heading, here - heading].find((i) => i >= 0 && i < this.groups && this.missing(i, heading) && !recent(i))
    const next = needed ?? this.unlearned(recent)
    if (next === undefined) return
    this.asked.set(next, this.turn)
    this.colours.group(next)
  }

  private closest(position: number, down: boolean): Layer | null {
    const start = down ? Math.floor(position) : Math.ceil(position)
    const step = down ? -1 : 1
    for (let i = start; Math.abs(i - start) <= NEARBY; i += step) {
      const picture = this.full.get(i)
      if (picture) return { index: i, picture }
    }
    for (let i = start; i >= 0 && i <= LAST; i += step) {
      const picture = this.light.get(i)
      if (picture) return { index: i, picture }
    }
    return null
  }

  tick(position: number, heading: number, moving: boolean): Drawn | null {
    if (this.broken) return null
    this.turn += 1
    this.speed += (Math.abs(position - this.near) - this.speed) * 0.25
    this.near = position
    this.unpack()
    this.feed(heading < 0 ? -1 : 1)
    if (!this.ready) return null
    const before = this.closest(position, true) ?? this.closest(position, false)
    const after = this.closest(position, false) ?? before
    if (!before || !after) return null
    const light = !this.full.has(before.index) || !this.full.has(after.index)
    this.rest = moving ? 0 : this.rest + 1
    const detail = this.rest > SETTLED ? 1 : this.sharpness
    const key = `${position}|${before.index}|${after.index}|${light}|${detail}`
    if (key !== this.drawn) this.painter.draw(position, before, after, this.depths, detail)
    this.drawn = key
    return { position, light }
  }

  pace(milliseconds: number, refresh: number) {
    const over = milliseconds / refresh - 1
    this.strain = Math.max(0, this.strain + (over > 0.45 ? Math.min(5, over) : -0.35))
    this.easy = over > 0.45 ? 0 : this.easy + 1
    if (this.strain > 10 && this.detail < DETAILS.length - 1) {
      this.detail = Math.min(DETAILS.length - 1, this.detail + (over > 3 ? 2 : 1))
      this.falls += 1
      this.strain = 0
      this.easy = 0
    } else if (this.easy > EASY && this.detail > 0 && this.falls < DETAILS.length) {
      this.detail -= 1
      this.easy = 0
    }
  }

  close() {
    this.broken = true
    this.canvas.removeEventListener('webglcontextlost', this.fail)
    this.queue.forEach((held) => this.painter.release(held))
    this.colours.close()
    this.distances.close()
    ;[...this.full.values(), ...this.spare, ...this.light.values(), ...this.depths, this.scratch].forEach((texture) => this.painter.drop(texture))
  }
}
