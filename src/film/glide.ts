import { FIXED, GONE, KEYS, LIT, SCENES, type Layer, type Vector } from './camera'
import type { FilmKind, FilmPart, FromWorker, ToWorker } from './messages'
import code from './unpack.worker?worker&url'
import { FIRST_POST_KEY } from './posts'
import { Painter, type Depth, type Picture, type Side } from './painter'

const TOWER: [Vector, Vector] = [[3, 23, 4.2], [3, 23, 47.6]]
const CREW = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) - 2))
const SMALL = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 8
const ROOM = { load: 20, keep: 45 }
const FINEST = SCENES[0].layers.length - 1
const BUDGET = { moving: { time: 3, pictures: 2 }, resting: { time: 6, pictures: 4 } }

export interface Mood {
  gone: boolean
  lit: number
  fixed: number
  woken: number
}

export interface Work {
  loaded: number
  outline: number
  seconds: number
  megabytes: number
  decodes: number
  uploads: number
}

function startWorker(heard: (message: FromWorker) => void, fail: () => void): { send: (message: ToWorker) => void; stop: () => void } {
  const waiting: ToWorker[] = []
  let worker: Worker | null = null
  let ready = false
  let stopped = false
  let copied = false
  const listen = (next: Worker) => {
    worker = next
    next.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if ('ready' in data) {
        ready = true
        waiting.splice(0).forEach((message) => next.postMessage(message))
      } else heard(data)
    }
    next.onerror = () => (ready ? fail() : copy())
  }
  const copy = () => {
    if (copied || stopped) return copied && !stopped ? fail() : undefined
    copied = true
    fetch(code)
      .then((reply) => reply.blob())
      .then((body) => {
        if (stopped) return
        listen(new Worker(URL.createObjectURL(new Blob([body], { type: 'text/javascript' })), { type: 'module' }))
      })
      .catch(fail)
  }
  try {
    listen(new Worker(code, { type: 'module' }))
  } catch {
    copy()
  }
  return {
    send: (message) => (ready ? worker!.postMessage(message) : waiting.push(message)),
    stop: () => {
      stopped = true
      worker?.terminate()
    },
  }
}

class Film {
  state: 'waiting' | 'coming' | 'kept' = 'waiting'
  readonly parts: Record<FilmKind, FilmPart[]> = { picture: [], depth: [] }
  tries = 0
  stored = 0

  constructor(
    readonly index: number,
    readonly scene: number,
    readonly detail: number,
    readonly layer: Layer,
  ) {}

  get total() {
    return this.layer.pictures.length + this.layer.depths.length
  }
}

interface Hand {
  film: number
  send: (message: ToWorker) => void
  stop: () => void
}

export class Glide {
  broken = false
  private readonly painter: Painter
  private readonly films: Film[] = SCENES.flatMap(({ layers }, scene) => layers.map((layer, i) => new Film(scene * layers.length + i, scene, i, layer)))
  private readonly outlines = this.films.filter(({ detail }) => detail === 0)
  private readonly outlined = new Set(this.outlines.flatMap(({ layer }) => layer.pictures.map(([key]) => key)))
  private readonly pictures = new Map<string, Picture>()
  private readonly depths = new Map<string, Depth>()
  private readonly needs = KEYS.map(() => 0)
  private readonly crew: Hand[]
  private readonly begun = performance.now()
  private seconds = 0
  private drawn = ''
  private room: [number, number] = [1920, 1080]
  private opened = 0

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly folder: string,
    paint: Promise<ImageBitmap>,
  ) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('This browser has no WebGL 2')
    canvas.addEventListener('webglcontextlost', this.lost)
    this.painter = new Painter(gl)
    for (const { layer } of this.films) for (const [key] of [...layer.pictures, ...layer.depths]) this.needs[key] += 1
    this.crew = Array.from({ length: CREW }, () => {
      const hand: Hand = { film: -1, ...startWorker((message) => this.hear(hand, message), this.fail) }
      return hand
    })
    paint.then((picture) => (this.broken ? picture.close() : this.painter.keepPaint(picture))).catch(this.fail)
  }

  get chip() {
    return this.painter.chip
  }

  get work(): Work {
    const share = (films: Film[]) => films.reduce((sum, film) => sum + film.stored, 0) / films.reduce((sum, film) => sum + film.total, 0)
    return {
      loaded: share(this.films),
      outline: share(this.outlines),
      seconds: this.seconds || (performance.now() - this.begun) / 1000,
      megabytes: this.painter.held / 1e6,
      decodes: this.opened,
      uploads: this.painter.uploads,
    }
  }

  outlineReady(scene: number) {
    return this.outlines[scene].state === 'kept'
  }

  private readonly fail = () => {
    this.broken = true
  }

  private readonly lost = (event: Event) => {
    event.preventDefault()
    this.broken = true
  }

  private hear(hand: Hand, message: FromWorker) {
    if ('part' in message) {
      this.opened += 1
      this.films[message.part.film].parts[message.part.kind].push(message.part)
    } else if ('unpacked' in message) hand.film = -1
    else if ('failed' in message) {
      const film = this.films[message.failed]
      hand.film = -1
      this.empty(film)
      film.tries += 1
      if (film.tries > 1 && film.detail === 0) this.fail()
    }
  }

  private empty(film: Film) {
    const { parts, layer } = film
    ;[...parts.picture, ...parts.depth].forEach(({ frame }) => frame?.close())
    parts.picture.length = parts.depth.length = 0
    for (const [key, flags] of layer.pictures) {
      const name = `${key}|${flags}`
      const picture = this.pictures.get(name)
      if (picture) {
        this.painter.drop(picture.light)
        this.painter.drop(picture.tint)
        this.pictures.delete(name)
        this.needs[key] += 1
      }
    }
    for (const [key, flags] of layer.depths) {
      const name = `${key}|${flags}`
      const depth = this.depths.get(name)
      if (depth) {
        this.painter.drop(depth.cells)
        this.painter.drop(depth.bounds)
        this.depths.delete(name)
        this.needs[key] += 1
      }
    }
    film.stored = 0
    film.state = 'waiting'
  }

  private keep(film: Film, kind: FilmKind) {
    const part = film.parts[kind].shift()
    if (!part) return false
    const list = kind === 'picture' ? film.layer.pictures : film.layer.depths
    const [key, flags, ...place] = list[part.index]
    const name = `${key}|${flags}`
    if (kind === 'picture') this.pictures.set(name, this.painter.keepPicture(part, place))
    else this.depths.set(name, this.painter.keepDepth(part))
    this.needs[key] -= 1
    film.stored += 1
    if (film.stored === film.total) film.state = 'kept'
    this.crew.find((hand) => hand.film === film.index)?.send({ taken: kind, film: film.index })
    return true
  }

  private arrange(position: number, moving: boolean) {
    const here = SCENES.findIndex(({ to }) => position <= KEYS[to].at)
    const away = (film: Film) => Math.abs(film.scene - here)
    const wanted = ({ detail, scene, state }: Film) => {
      const room = state === 'waiting' ? ROOM.load : ROOM.keep
      return !SMALL || detail < FINEST || (position > KEYS[SCENES[scene].from].at - room && position < KEYS[SCENES[scene].to].at + room)
    }
    const rank = (film: Film) => film.detail * 10 + away(film) + (film.scene < here ? 0.5 : 0)
    const order = [...this.films].sort((a, b) => rank(a) - rank(b))
    for (const film of this.films) if (film.state === 'kept' && !wanted(film)) this.empty(film)
    for (const hand of this.crew) {
      if (hand.film >= 0) continue
      const next = order.find((film) => film.state === 'waiting' && film.tries < 2 && wanted(film))
      if (!next) break
      next.state = 'coming'
      hand.film = next.index
      const full = (tail: string) => new URL(`${this.folder}${SCENES[next.scene].name}-${next.detail + 1}${tail}.ivf`, document.baseURI).href
      hand.send({ order: { film: next.index, picture: full(''), depth: full('-depth'), packed: this.painter.packs, places: next.layer.pictures.map(([, , ...place]) => place) } })
    }
    const { time, pictures } = moving ? BUDGET.moving : BUDGET.resting
    const until = performance.now() + time
    let count = 0
    for (const film of order) {
      const most = moving && film.detail > 0 ? 1 : pictures
      while (count < most && performance.now() < until && (this.keep(film, 'depth') || this.keep(film, 'picture'))) count += 1
    }
    if (!this.seconds && this.films.every((film) => film.state === 'kept' || !wanted(film))) this.seconds = (performance.now() - this.begun) / 1000
  }

  private ready(key: number) {
    return this.needs[key] === 0 && (key < FIRST_POST_KEY || this.painter.painted)
  }

  private around(position: number): [number, number] | null {
    let next = KEYS.findIndex(({ at }) => at > position)
    if (next < 0) next = KEYS.length - 1
    const seek = (from: number, way: 1 | -1) => {
      for (let key = from; key >= 0 && key < KEYS.length; key += way) {
        if (this.ready(key)) return key
        if (this.outlined.has(key)) return -1
      }
      return -1
    }
    const before = seek(next - 1, -1)
    const after = seek(next, 1)
    if (before >= 0 && after >= 0) return [before, after]
    if (before > 0 && KEYS[before].at === position) {
      const earlier = seek(before - 1, -1)
      if (earlier >= 0) return [earlier, before]
    }
    return null
  }

  private side(key: number, { gone, fixed }: Mood): Side {
    const mended = this.pictures.get(`${key}|${FIXED}`)
    const other = mended ?? (gone ? this.pictures.get(`${key}|${GONE}`) : undefined)
    return {
      key: KEYS[key],
      whole: this.pictures.get(`${key}|0`)!,
      other,
      share: mended ? fixed : 1,
      mends: mended !== undefined,
      lit: (other && this.pictures.get(`${key}|${GONE | LIT}`)) ?? this.pictures.get(`${key}|${LIT}`),
      depth: (gone ? this.depths.get(`${key}|${GONE}`) : undefined) ?? this.depths.get(`${key}|0`)!,
    }
  }

  fit(width: number, height: number) {
    this.room = [width, height]
    this.drawn = ''
  }

  tick(position: number, moving: boolean, mood: Mood, hidden: boolean): boolean {
    if (this.broken) return false
    this.arrange(position, moving)
    const pair = this.around(position)
    if (!pair || this.broken) return false
    const [before, after] = pair
    const name = `${position}|${before}|${after}|${mood.gone}|${mood.lit}|${mood.fixed}|${mood.woken}`
    if (hidden || name === this.drawn) return true
    this.painter.fit(...this.room)
    const sides = [this.side(before, mood), this.side(after, mood)] as const
    const wakes = SCENES.length > 3 && after >= SCENES[3].from
    this.painter.draw(position, ...sides, wakes ? mood.woken : mood.lit, wakes ? TOWER : null)
    const part = (position - sides[0].key.at) / (sides[1].key.at - sides[0].key.at)
    const row = (key: number) => Math.max(0, key - FIRST_POST_KEY) * 2
    const seen = (from: number, to: number) => (before > to ? 0 : before >= from ? 1 : after >= from ? Math.min(1, part * 4) : 0)
    if (after >= FIRST_POST_KEY) this.painter.drawPosts(position, ...sides, sides[1].mends ? mood.fixed : mood.lit, [row(before), row(after)], seen)
    this.drawn = name
    return true
  }

  close() {
    this.broken = true
    this.canvas.removeEventListener('webglcontextlost', this.lost)
    this.crew.forEach(({ stop }) => stop())
    this.films.forEach((film) => this.empty(film))
    this.painter.tidy()
  }
}
