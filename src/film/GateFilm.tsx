import { useEffect, useRef, useState, type RefObject } from 'react'
import { useDemo } from '../demo/DemoContext'
import { sceneLabel } from '../demo/wording'
import { COURT_AT, GATE_AT, NOTICE_AT, poseAt, project, REPAIR_AT, STOPS as RESTS, type Vector } from './camera'
import { Glide } from './glide'
import { canDecode } from './ivf'
import { useReadout } from './readout'
import { Rally } from './rally'
import { Reel } from './reel'

const BASE = import.meta.env.BASE_URL

const POSTS = `${BASE}film/posts.png`
const LET_IN = `${BASE}film/let-in.ivf`
const RALLY = `${BASE}film/rally.ivf`
const PLACES = `${BASE}film/rally.json`
const LET_IN_SHAPE = `${BASE}film/let-in-shape.webp`
const LET_IN_FPS = 30
const VAN: [number, number, number] = [-5.7, -49.3, 2.25]
const COURT: [number, number, number] = [-28.6, -16.8, 2]
const LAMP: Vector = [7.2, -14, 5.9]
const TOWER: Vector = [3, 23, 51.5]
const CLIMB_SECONDS = 1.5
const LAMP_VIEWS = ['repair', 'repair-fixed']
const TOWER_VIEWS = ['notice', 'notice-fixed', 'notice-lit', 'notice-fixed-lit']
const VIEWS = [...LAMP_VIEWS, ...(RESTS.length > 3 ? TOWER_VIEWS : [])]
const STOPS = [0, ...RESTS]
const FIRST = ['', 'gate', 'court', 'repair', 'notice'].map((name) => name && `${BASE}film/${name}-first.webp`)
const STEP = 0.0024
const NEAR = 0.06
const EASE = 11
const LONGEST_LAG = 16
const CROSSING = 9
const START_AGAIN = GATE_AT * 0.8
const PART = { left: 768, top: 200, width: 672, height: 880 }
const SHAPE = { columns: 20, width: 84, height: 110, gap: 1 }
const WIDTH = 1920
const HEIGHT = 1080

interface Films {
  glide: Glide
  letIn?: Reel
  shape?: ImageBitmap
  rally?: Rally
}

interface Props {
  progress: RefObject<number>
  running: boolean
  still: boolean
  chapter: number
  toGate: () => void
}

async function loadPicture(url: string): Promise<ImageBitmap> {
  const image = new Image()
  image.src = url
  await image.decode()
  return createImageBitmap(image)
}

const whole = (image: HTMLImageElement | null | undefined) => Boolean(image?.complete && image.naturalWidth > 0)

const viewOf = (scene: number, fixed: number, woken: number) =>
  scene < 3 ? scene : 3 + (scene === 3 ? Math.round(fixed) : LAMP_VIEWS.length + Math.round(fixed) + Math.round(woken) * 2)

const strike = (seconds: number) => {
  const beats = [[0, 0], [0.07, 0.55], [0.13, 0.15], [0.22, 0.8], [0.3, 0.45], [0.7, 1]]
  const next = beats.findIndex(([at]) => at > seconds)
  if (next < 0) return 1
  const [from, a] = beats[next - 1]
  const [to, b] = beats[next]
  return a + ((b - a) * (seconds - from)) / (to - from)
}

export function GateFilm({ progress, running, still, chapter, toGate }: Props) {
  const { state, dispatch } = useDemo()
  const canvas = useRef<HTMLCanvasElement>(null)
  const courtLit = useRef<HTMLImageElement>(null)
  const stills = useRef<(HTMLImageElement | null)[]>([])
  const loading = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLImageElement[]>([])
  const read = useRef(state.noticeRead)
  read.current = state.noticeRead
  const [rest, setRest] = useState(still)
  const letInView = useRef<HTMLDivElement>(null)
  const moving = useRef<HTMLCanvasElement>(null)
  const players = useRef<HTMLCanvasElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const films = useRef<Films | null>(null)
  const able = useRef(!still)
  const [live, setLive] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const phase = useRef(state.gate)
  phase.current = state.gate
  const booked = useRef(state.courtSlot !== null)
  booked.current = state.courtSlot !== null
  const working = useRef(state.light === 'fixed')
  working.current = state.light === 'fixed'
  const text = sceneLabel(chapter, state)
  const { note, panel } = useReadout()
  const under = (place: number) => ({ backgroundImage: `url(${FIRST[place]})` })
  const keep = (place: number) => (element: HTMLImageElement | null) => {
    stills.current[place] = element
  }

  useEffect(() => {
    first.current = FIRST.map((url) => {
      const image = new Image()
      if (url) image.src = url
      return image
    })
  }, [])

  useEffect(() => {
    if (still) return setRest(true)
    let open = true
    const box = canvas.current!
    const watcher = new ResizeObserver(([entry]) => {
      const exact = entry.devicePixelContentBoxSize?.[0]
      const width = exact?.inlineSize ?? Math.round(entry.contentRect.width * window.devicePixelRatio)
      const height = exact?.blockSize ?? Math.round(entry.contentRect.height * window.devicePixelRatio)
      if (width > 0 && height > 0) films.current?.glide.fit(width, height)
    })
    const again = () => setAttempt((count) => count + 1)
    box.addEventListener('webglcontextrestored', again)
    able.current = true
    canDecode()
      .then(async (yes) => {
        if (!open) return
        able.current = yes
        if (!yes) return setRest(true)
        const glide = new Glide(box, `${BASE}film/`, loadPicture(POSTS))
        const rally = Rally.on(players.current!)
        films.current = { glide, rally }
        watcher.observe(box)
        setLive(true)
        const until = (ready: () => boolean) =>
          new Promise<void>((done) => {
            const look = () => (!open || ready() ? done() : window.setTimeout(look, 60))
            look()
          })
        await until(() => glide.broken || glide.outlineReady(0))
        if (!open) return
        const [letIn, shape] = await Promise.all([Reel.load(LET_IN), loadPicture(LET_IN_SHAPE)])
        if (!open) return letIn.close()
        letIn.play(0)
        films.current = { glide, letIn, shape, rally }
        await until(() => glide.broken || booked.current || glide.work.outline === 1)
        if (!open) return
        setRest(true)
        await rally?.load(RALLY, PLACES)
      })
      .catch(() => {
        if (!open) return
        setRest(true)
        if (!films.current) able.current = false
      })
    return () => {
      open = false
      watcher.disconnect()
      box.removeEventListener('webglcontextrestored', again)
      films.current?.glide.close()
      films.current?.letIn?.close()
      films.current?.rally?.close()
      films.current = null
      setLive(false)
    }
  }, [attempt, still])

  useEffect(() => {
    if (state.gate === 'entering' || state.gate === 'leaving') toGate()
  }, [state.gate, toGate])

  useEffect(() => {
    if (!running) return
    const layer = moving.current!.getContext('2d')!
    let shown = progress.current
    let wasScrolling = false
    let clock = 0
    let cover = 0
    let last = performance.now()
    let request = 0
    let alive = 0
    let refresh = 16.7
    const gaps: number[] = []
    let layered = -1
    let top = 0
    let told = -1
    const crisp = [1, 0, 0, ...VIEWS.map(() => 0)]
    let woken = read.current ? 1 : 0
    let lit = booked.current ? 1 : 0
    let struck = lit ? 9 : 0
    let fixed = working.current ? 1 : 0
    let mended = fixed ? 9 : 0

    const here = (stop: number) => whole(stills.current[viewOf(stop, 0, 0)]) || whole(first.current[stop])

    const drawMoving = (reel: Reel, shape: ImageBitmap, wanted: number) => {
      const shot = reel.play(wanted)
      if (!shot || shot.index === layered) return
      const { picture, index } = shot
      layered = index
      const column = index % SHAPE.columns
      const row = Math.floor(index / SHAPE.columns)
      layer.globalCompositeOperation = 'copy'
      layer.drawImage(picture, PART.left, PART.top, PART.width, PART.height)
      layer.globalCompositeOperation = 'destination-in'
      layer.drawImage(
        shape,
        column * (SHAPE.width + SHAPE.gap * 2) + SHAPE.gap,
        row * (SHAPE.height + SHAPE.gap * 2) + SHAPE.gap,
        SHAPE.width,
        SHAPE.height,
        PART.left,
        PART.top,
        PART.width,
        PART.height,
      )
    }

    const draw = (now: number) => {
      if (!canvas.current) return
      request = requestAnimationFrame(draw)
      const spent = now - last
      const delta = Math.min(0.1, spent / 1000)
      gaps.push(spent)
      if (gaps.length === 40) {
        refresh = Math.min(34, Math.max(4, gaps.sort((a, b) => a - b)[10]))
        gaps.length = 0
      }
      last = now
      const glide = films.current?.glide
      const wanted = progress.current
      const gap = wanted - shown
      const eased = Math.abs(gap) < STEP ? wanted : shown + gap * (1 - Math.exp(-delta * EASE))
      shown = still ? STOPS.reduce((best, stop) => (Math.abs(stop - wanted) < Math.abs(best - wanted) ? stop : best)) : Math.min(wanted + LONGEST_LAG, Math.max(wanted - LONGEST_LAG, eased))

      const arrived = Math.abs(shown - GATE_AT) < NEAR
      const letIn = films.current?.letIn
      const seconds = letIn ? letIn.length / LET_IN_FPS : 0
      const opening = phase.current === 'entering' || (phase.current === 'done' && clock > 0 && clock < seconds)
      const past = !opening && (phase.current === 'done' || phase.current === 'leaving')
      if (past && shown < START_AGAIN) dispatch({ type: 'startAgain' })
      if (opening && shown > GATE_AT + 1) clock = Math.max(clock, seconds || 9)
      if (opening && arrived) clock = Math.min(clock + delta, seconds || 9)
      if (phase.current === 'waiting' || phase.current === 'arriving') clock = 0

      const frame = letIn && opening && clock > 0 ? Math.min(letIn.length - 1, Math.floor(clock * LET_IN_FPS)) : -1
      if (letIn && frame >= 0) {
        drawMoving(letIn, films.current!.shape!, frame)
      } else if (layered >= 0 && (past || cover < 0.01)) {
        layer.clearRect(0, 0, WIDTH, HEIGHT)
        layered = -1
      }

      const covering = arrived && (past || (opening && clock > 0 && (!letIn || layered >= 0)))
      const cut = covering && opening && layered >= 0
      cover = cut ? 1 : cover + ((covering ? 1 : 0) - cover) * (1 - Math.exp(-delta * 14))

      const scrolling = Math.abs(gap) >= STEP
      if (booked.current) {
        struck += delta
        lit = strike(struck)
      } else {
        struck = 0
        lit = lit < 0.01 ? 0 : lit * Math.exp(-delta * 9)
      }
      if (working.current) {
        mended += delta
        fixed = strike(mended)
      } else {
        mended = 0
        fixed = fixed < 0.01 ? 0 : fixed * Math.exp(-delta * 9)
      }
      woken = Math.max(0, Math.min(1, woken + (read.current ? delta / CLIMB_SECONDS : -delta * 3)))
      const gone = phase.current === 'done' || phase.current === 'leaving' || (phase.current === 'entering' && shown > GATE_AT)
      const hidden = cover === 1 && arrived
      const ready = glide !== undefined && glide.tick(shown, scrolling, { gone, lit, fixed, woken }, hidden)
      note({ now, spent, moving: scrolling && wasScrolling, position: shown, behind: Math.abs(wanted - shown), ready, letIn: opening ? layered : -1, refresh, glide })
      wasScrolling = scrolling

      const atStop = STOPS.findIndex((stop) => Math.abs(shown - stop) < NEAR)
      const nearest = STOPS.reduce((best, stop, k) => (Math.abs(stop - shown) < Math.abs(STOPS[best] - shown) && here(k) ? k : best), 0)
      const scene = ready ? atStop : nearest
      const calm = (mood: number) => mood === 0 || mood === 1
      const sharp = scene < 0 || (ready && scene === 1 && gone) ? -1 : viewOf(scene, fixed, woken)
      const steady = (sharp < 3 || (calm(fixed) && calm(woken))) && (sharp !== 2 || lit === 0 || whole(courtLit.current))
      const usable = sharp >= 0 && whole(stills.current[sharp]) && (!ready || steady)
      top = usable ? sharp : ready ? -1 : viewOf(scene, 0, 0)
      crisp.forEach((seen, k) => {
        const target = k === top ? 1 : !ready && k < top && crisp[top] < 1 ? seen : 0
        const speed = ready ? (target > seen ? 7 : 40) : CROSSING
        const next = seen + (target - seen) * (1 - Math.exp(-delta * speed))
        crisp[k] = Math.abs(target - next) < 0.004 ? target : next
        const image = stills.current[k]
        if (image) image.style.opacity = String(crisp[k])
      })
      const covered = crisp.some((seen, k) => k > 0 && seen === 1)
      alive = ready ? (covered ? 1 : Math.min(1, alive + delta * 8)) : top === 0 || covered ? Math.max(0, alive - delta * 8) : alive
      canvas.current!.style.opacity = String(alive)
      courtLit.current!.style.opacity = String(crisp[2] === 1 ? lit : crisp[2] * lit)
      const share = still || !able.current || !glide || glide.broken ? 1 : glide.work.outline
      if (loading.current && share !== told) {
        told = share
        loading.current.style.setProperty('--share', String(share))
        loading.current.dataset.busy = String(share < 1)
      }
      letInView.current!.style.opacity = String(cover < 0.004 ? 0 : cover > 0.996 ? 1 : cover)

      const box = canvas.current!
      films.current?.rally?.tick(shown, lit, delta, box.offsetWidth, box.offsetHeight)
      if (!ready && atStop !== 2) players.current!.style.opacity = '0'
      const scale = Math.max(box.offsetWidth / WIDTH, box.offsetHeight / HEIGHT)
      const place = shown > (REPAIR_AT + NOTICE_AT) / 2 ? TOWER : shown > (COURT_AT + REPAIR_AT) / 2 ? LAMP : shown > (GATE_AT + COURT_AT) / 2 ? COURT : VAN
      const spot = project(poseAt(shown), place)
      const x = (spot[0] - 0.5) * WIDTH * scale + box.offsetWidth / 2
      const y = (spot[1] - 0.5) * HEIGHT * scale + box.offsetHeight / 2
      label.current!.style.transform = `translate(${x}px, ${y}px)`
      const atGate = (ready || atStop >= 0) && shown < GATE_AT + 6 && progress.current < (GATE_AT + COURT_AT) / 2 && (phase.current === 'waiting' || phase.current === 'arriving')
      const caughtUp = Math.abs(progress.current - shown) < 12 && (ready || atStop >= 0)
      const settled = Math.abs(shown - COURT_AT) < 4 || Math.abs(shown - REPAIR_AT) < 4 || shown > NOTICE_AT - 4
      label.current!.style.opacity = atGate || (caughtUp && settled) ? '1' : '0'
    }
    request = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(request)
  }, [dispatch, note, progress, running, still])

  return (
    <>
      <div className="film" data-live={live}>
        <img ref={keep(0)} src={`${BASE}film/${rest ? 'wide' : 'wide-first'}.webp`} width={2560} height={1440} fetchPriority="high" alt="A gated community at dusk seen from above, with three towers, courts, a pool and the main gate" />
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true" />
        <img ref={keep(1)} src={rest ? `${BASE}film/gate.webp` : undefined} width={2560} height={1440} alt="" style={under(1)} />
        <div className="film-let-in" ref={letInView}>
          <img src={rest || state.gate !== 'waiting' ? `${BASE}film/inside.webp` : undefined} width={2560} height={1440} alt="" />
          <canvas ref={moving} width={WIDTH} height={HEIGHT} aria-hidden="true" />
        </div>
        <img ref={keep(2)} src={rest ? `${BASE}film/court.webp` : undefined} width={2560} height={1440} alt="" style={under(2)} />
        <img ref={courtLit} src={rest || booked.current ? `${BASE}film/court-lit.webp` : undefined} width={2560} height={1440} alt="" />
        {VIEWS.map((name, i) => (
          <img
            key={name}
            ref={keep(3 + i)}
            src={rest ? `${BASE}film/${name}.webp` : undefined}
            width={2560}
            height={1440}
            alt=""
            style={name === 'repair' || name === 'notice' ? under(name === 'repair' ? 3 : 4) : undefined}
          />
        ))}
        <canvas className="film-players" ref={players} width={WIDTH} height={HEIGHT} aria-hidden="true" />
      </div>
      <div className="scene-label" ref={label} aria-hidden="true">
        <span>{text}</span>
      </div>
      <div className="film-loading" ref={loading} aria-hidden="true" />
      {panel}
    </>
  )
}
