import { FIXED, GONE, KEYS, LIT, SCENES, type Scene, type Vector } from './camera'
import type { FilmKind, FilmPart, FromWorker, ToWorker } from './messages'
import code from './unpack.worker?worker&url'
import { FIRST_POST_KEY } from './posts'
import { Painter, type Depth, type Picture, type Side } from './painter'

const SPEND = 6
const TOWER: [Vector, Vector] = [[3, 23, 4.2], [3, 23, 47.6]]
const PASS = { on: 0.6, back: 0.45 }

export interface FilmFiles {
  picture: string
  depth: string
}

export interface Mood {
  gone: boolean
  lit: number
  fixed: number
  woken: number
}

export interface Work {
  loaded: number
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
  opened = 0
  private readonly pictures = new Map<string, Picture>()
  private readonly depths = new Map<string, Depth>()
  private readonly parts: Record<FilmKind, FilmPart[]> = { picture: [], depth: [] }
  private readonly given: Record<FilmKind, number> = { picture: 0, depth: 0 }
  private readonly worker: ReturnType<typeof startWorker>
  private readonly needs = new Map<number, number>()

  constructor(
    readonly scene: Scene,
    files: FilmFiles,
    private readonly painter: Painter,
    fail: () => void,
  ) {
    for (const [key] of [...scene.pictures, ...scene.depths]) this.needs.set(key, (this.needs.get(key) ?? 0) + 1)
    this.worker = startWorker((message) => {
      if ('failed' in message) return fail()
      if (!('part' in message)) return
      this.opened += 1
      this.parts[message.part.kind].push(message.part)
    }, fail)
    const full = (path: string) => new URL(path, document.baseURI).href
    this.worker.send({ order: { picture: full(files.picture), depth: full(files.depth), packed: painter.packs, places: scene.pictures.map(([, , ...place]) => place) } })
  }

  get total() {
    return this.scene.pictures.length + this.scene.depths.length
  }

  get stored() {
    return this.given.picture + this.given.depth
  }

  get done() {
    return this.stored === this.total
  }

  ready(key: number) {
    return this.needs.get(key) === 0
  }

  private keep(kind: FilmKind) {
    const part = this.parts[kind].shift()
    if (!part) return false
    const list = kind === 'picture' ? this.scene.pictures : this.scene.depths
    const [key, flags] = list[part.index]
    const name = `${key}|${flags}`
    if (kind === 'picture') this.pictures.set(name, this.painter.keepPicture(part, list[part.index].slice(2)))
    else this.depths.set(name, this.painter.keepDepth(part))
    this.given[kind] += 1
    this.needs.set(key, this.needs.get(key)! - 1)
    this.worker.send({ taken: kind })
    if (this.done) this.worker.stop()
    return true
  }

  load(until: number, most: number) {
    let count = 0
    while (count < most && performance.now() < until && (this.keep('depth') || this.keep('picture'))) count += 1
    return count
  }

  side(key: number, { gone, fixed }: Mood): Side {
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

  close() {
    this.worker.stop()
    ;[...this.parts.picture, ...this.parts.depth].forEach(({ frame }) => frame?.close())
    this.pictures.forEach(({ light, tint }) => [light, tint].forEach((plane) => this.painter.drop(plane)))
    this.depths.forEach(({ cells, bounds }) => [cells, bounds].forEach((plane) => this.painter.drop(plane)))
  }
}

export class Glide {
  broken = false
  low = 0
  high = 0
  private readonly painter: Painter
  private readonly films: (Film | null)[] = SCENES.map(() => null)
  private readonly begun = performance.now()
  private seconds = 0
  private drawn = ''
  private room: [number, number] = [1920, 1080]
  private second = 1

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly files: FilmFiles[],
    paint: Promise<ImageBitmap>,
  ) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('This browser has no WebGL 2')
    canvas.addEventListener('webglcontextlost', this.lost)
    this.painter = new Painter(gl)
    paint.then((picture) => (this.broken ? picture.close() : this.painter.keepPaint(picture))).catch(this.fail)
  }

  get chip() {
    return this.painter.chip
  }

  get work(): Work {
    const films = this.films.filter((film) => film !== null)
    const total = films.reduce((sum, film) => sum + film.total, 0)
    return {
      loaded: total ? films.reduce((sum, film) => sum + film.stored, 0) / total : 0,
      seconds: this.seconds || (performance.now() - this.begun) / 1000,
      megabytes: this.painter.held / 1e6,
      decodes: films.reduce((sum, film) => sum + film.opened, 0),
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

  private filmOf(key: number) {
    return this.films[SCENES.findIndex(({ from, to }) => key >= from && key <= to)]
  }

  private ready(key: number) {
    return (key < FIRST_POST_KEY || this.painter.painted) && (this.filmOf(key)?.ready(key) ?? false)
  }

  private arrange(position: number, moving: boolean) {
    const here = SCENES.findIndex(({ to }) => position <= KEYS[to].at)
    if (here === 0) this.second = 1
    else if (here === SCENES.length - 1) this.second = here - 1
    else {
      const from = KEYS[SCENES[here - 1].to].at
      const way = (position - from) / (KEYS[SCENES[here].to].at - from)
      if (way > PASS.on) this.second = here + 1
      else if (way < PASS.back || Math.abs(this.second - here) !== 1) this.second = here - 1
    }
    SCENES.forEach((scene, i) => {
      const film = this.films[i]
      const near = i === here || i === this.second
      if (film && !near) {
        film.close()
        this.films[i] = null
      }
      const settled = i === here || this.films[here]?.done
      if (!film && near && settled) this.films[i] = new Film(scene, this.files[i], this.painter, this.fail)
    })
    const own = this.films[here]
    const until = performance.now() + SPEND
    if (own && !own.done) own.load(until, moving ? 2 : 12)
    else this.films.find((film) => film && !film.done)?.load(until, moving ? 1 : 2)
    if (!this.seconds && this.films.every((film, i) => film?.done || (i !== here && i !== this.second))) this.seconds = (performance.now() - this.begun) / 1000
  }

  private measure(position: number) {
    let key = KEYS.findIndex(({ at }) => at > position) - 1
    if (key < 0) key = KEYS.length - 2
    if (!this.ready(key) || !this.ready(key + 1)) {
      const other = KEYS[key].at === position && key > 0 && this.ready(key) && this.ready(key - 1) ? key - 1 : -1
      if (other < 0) {
        this.low = this.high = -1
        return -1
      }
      key = other
    }
    let first = key
    let last = key + 1
    while (first > 0 && this.ready(first - 1)) first -= 1
    while (last < KEYS.length - 1 && this.ready(last + 1)) last += 1
    this.low = KEYS[first].at
    this.high = KEYS[last].at
    return key
  }

  fit(width: number, height: number) {
    this.room = [width, height]
    this.drawn = ''
  }

  tick(position: number, moving: boolean, mood: Mood, hidden: boolean): boolean {
    if (this.broken) return false
    this.arrange(position, moving)
    const before = this.measure(position)
    if (before < 0 || this.broken) return false
    const name = `${position}|${mood.gone}|${mood.lit}|${mood.fixed}|${mood.woken}`
    if (hidden || name === this.drawn) return true
    this.painter.fit(...this.room)
    const sides = [this.filmOf(before)!.side(before, mood), this.filmOf(before + 1)!.side(before + 1, mood)] as const
    const wakes = SCENES.length > 3 && before + 1 >= SCENES[3].from
    this.painter.draw(position, ...sides, wakes ? mood.woken : mood.lit, wakes ? TOWER : null)
    const row = before - FIRST_POST_KEY
    const part = (position - sides[0].key.at) / (sides[1].key.at - sides[0].key.at)
    if (row >= -1) this.painter.drawPosts(position, ...sides, sides[1].mends ? mood.fixed : mood.lit, [Math.max(0, row) * 2, (row + 1) * 2], (from, to) => (before > to ? 0 : before >= from ? 1 : before + 1 >= from ? Math.min(1, part * 4) : 0))
    this.drawn = name
    return true
  }

  close() {
    this.broken = true
    this.canvas.removeEventListener('webglcontextlost', this.lost)
    this.films.forEach((film) => film?.close())
    this.painter.tidy()
  }
}
