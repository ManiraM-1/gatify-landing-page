import { KEYS } from './camera'
import { CODEC, streamFrames } from './ivf'
import { Painter, type Depth, type Picture, type Unpacked } from './painter'

const WAITING = 8
const SPEND = 7

type Taker = (unpacked: Unpacked) => void

class Unpacking {
  decoded = 0
  private readonly decoder: VideoDecoder
  private readonly frames: Uint8Array[] = []
  private readonly ready: Unpacked[] = []
  private sent = 0
  private taken = 0
  private ended = false

  constructor(
    url: string,
    private readonly painter: Painter,
    fail: () => void,
  ) {
    this.decoder = new VideoDecoder({
      output: async (frame) => {
        this.decoded += 1
        this.ready.push(await this.painter.unpack(frame))
        this.feed()
      },
      error: fail,
    })
    this.decoder.configure({ codec: CODEC, optimizeForLatency: true })
    streamFrames(url, (frame) => {
      this.frames.push(frame)
      this.feed()
    }).then(() => {
      this.ended = true
      this.feed()
    }, fail)
  }

  get done() {
    return this.taken === KEYS.length
  }

  private feed() {
    if (this.decoder.state !== 'configured') return
    while (this.sent < this.frames.length && this.sent - this.taken < WAITING) {
      const type = this.sent === 0 ? 'key' : 'delta'
      this.decoder.decode(new EncodedVideoChunk({ type, timestamp: this.sent, data: this.frames[this.sent] }))
      this.sent += 1
      if (this.ended && this.sent === this.frames.length) this.decoder.flush().catch(() => undefined)
    }
  }

  take(use: Taker) {
    const at = this.ready.findIndex((unpacked) => unpacked.index === this.taken)
    if (at < 0) return false
    use(this.ready.splice(at, 1)[0])
    this.taken += 1
    if (this.done) this.close()
    else this.feed()
    return true
  }

  close() {
    this.ready.splice(0).forEach(({ frame }) => frame?.close())
    if (this.decoder.state !== 'closed') this.decoder.close()
  }
}

export interface Work {
  loaded: number
  seconds: number
  megabytes: number
  decodes: number
  uploads: number
}

export class Glide {
  broken = false
  private readonly painter: Painter
  private readonly colours: Unpacking
  private readonly distances: Unpacking
  private readonly pictures: Picture[] = []
  private readonly depths: Depth[] = []
  private readonly begun = performance.now()
  private seconds = 0
  private drawn = -1
  private room: [number, number] = [1920, 1080]

  constructor(
    private readonly canvas: HTMLCanvasElement,
    colours: string,
    distances: string,
  ) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('This browser has no WebGL 2')
    canvas.addEventListener('webglcontextlost', this.lost)
    this.painter = new Painter(gl)
    this.distances = new Unpacking(distances, this.painter, this.fail)
    this.colours = new Unpacking(colours, this.painter, this.fail)
  }

  get chip() {
    return this.painter.chip
  }

  get reach() {
    const whole = Math.min(this.pictures.length, this.depths.length)
    return this.broken || whole < 2 ? 0 : KEYS[whole - 1].at
  }

  get work(): Work {
    return {
      loaded: Math.min(this.pictures.length, this.depths.length) / KEYS.length,
      seconds: this.seconds || (performance.now() - this.begun) / 1000,
      megabytes: this.painter.held / 1e6,
      decodes: this.colours.decoded + this.distances.decoded,
      uploads: this.painter.uploads,
    }
  }

  private readonly fail = () => {
    this.broken = true
  }

  private readonly lost = (event: Event) => {
    event.preventDefault()
    this.broken = true
  }

  private load() {
    if (this.seconds) return
    const until = performance.now() + SPEND
    do {
      const depth = this.distances.take((unpacked) => this.depths.push(this.painter.keepDepth(unpacked)))
      const picture = this.colours.take((unpacked) => this.pictures.push(this.painter.keepPicture(unpacked)))
      if (!depth && !picture) break
    } while (performance.now() < until)
    if (!this.colours.done || !this.distances.done) return
    this.painter.tidy()
    this.seconds = (performance.now() - this.begun) / 1000
  }

  fit(width: number, height: number) {
    this.room = [width, height]
    this.drawn = -1
  }

  tick(position: number): boolean {
    if (this.broken) return false
    this.load()
    if (this.broken || this.reach === 0 || position > this.reach) return false
    if (position === this.drawn) return true
    this.painter.fit(...this.room)
    let before = 0
    while (before < KEYS.length - 2 && KEYS[before + 1].at <= position) before += 1
    this.painter.draw(position, this.pictures, this.depths, before)
    this.drawn = position
    return true
  }

  close() {
    this.broken = true
    this.canvas.removeEventListener('webglcontextlost', this.lost)
    this.colours.close()
    this.distances.close()
    this.painter.tidy()
    this.pictures.forEach(({ light, tint }) => [light, tint].forEach((plane) => this.painter.drop(plane)))
    this.depths.forEach(({ cells, bounds }) => [cells, bounds].forEach((plane) => this.painter.drop(plane)))
  }
}
