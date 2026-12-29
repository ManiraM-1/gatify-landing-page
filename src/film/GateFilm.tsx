import { useEffect, useRef, useState, type RefObject } from 'react'
import { useDemo } from '../demo/DemoContext'
import { sceneLabel } from '../demo/wording'
import { LAST, poseAt, project } from './camera'
import { Glide } from './glide'
import { canDecode } from './ivf'
import { useReadout } from './readout'
import { Reel } from './reel'

const GLIDE = '/film/glide.ivf'
const DEPTH = '/film/depth.ivf'
const LET_IN = '/film/let-in.ivf'
const LET_IN_SHAPE = '/film/let-in-shape.webp'
const LET_IN_FPS = 30
const VAN: [number, number, number] = [-5.7, -49.3, 2.25]
const STEP = 0.00002
const PART = { left: 768, top: 200, width: 672, height: 880 }
const SHAPE = { columns: 20, width: 84, height: 110, gap: 1 }
const WIDTH = 1920
const HEIGHT = 1080
const AT_GATE = 0.9995

interface Films {
  glide: Glide
  letIn?: Reel
  shape?: ImageBitmap
}

interface Props {
  progress: RefObject<number>
  running: boolean
  still: boolean
  toGate: () => void
}

async function loadPicture(url: string): Promise<ImageBitmap> {
  const image = new Image()
  image.src = url
  await image.decode()
  return createImageBitmap(image)
}

const settle = (value: number, target: number, delta: number) => {
  const next = value + (target - value) * (1 - Math.exp(-delta * (target > value ? 7 : 40)))
  return Math.abs(target - next) < 0.004 ? target : next
}

const fade = (from: number, to: number, value: number) => Math.min(1, Math.max(0, (value - from) / (to - from)))

export function GateFilm({ progress, running, still, toGate }: Props) {
  const { state, dispatch } = useDemo()
  const canvas = useRef<HTMLCanvasElement>(null)
  const wide = useRef<HTMLImageElement>(null)
  const gate = useRef<HTMLImageElement>(null)
  const letInView = useRef<HTMLDivElement>(null)
  const moving = useRef<HTMLCanvasElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const films = useRef<Films | null>(null)
  const able = useRef(!still)
  const [live, setLive] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const phase = useRef(state.gate)
  phase.current = state.gate
  const text = sceneLabel(0, state)
  const { note, panel } = useReadout()

  useEffect(() => {
    if (still) return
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
        if (!yes) return
        const glide = new Glide(box, GLIDE, DEPTH)
        films.current = { glide }
        watcher.observe(box)
        setLive(true)
        const [letIn, shape] = await Promise.all([Reel.load(LET_IN), loadPicture(LET_IN_SHAPE)])
        if (!open) return letIn.close()
        letIn.play(0)
        films.current = { glide, letIn, shape }
      })
      .catch(() => {
        if (open && !films.current) able.current = false
      })
    return () => {
      open = false
      watcher.disconnect()
      box.removeEventListener('webglcontextrestored', again)
      films.current?.glide.close()
      films.current?.letIn?.close()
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
    let crispWide = 1
    let crispGate = 0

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
      const reach = glide ? glide.reach / LAST : 0
      const following = !still && able.current && !glide?.broken && shown <= reach
      const wanted = following ? Math.min(progress.current, reach) : progress.current
      const gap = wanted - shown
      shown = still ? Math.round(wanted) : Math.abs(gap) < STEP ? wanted : shown + gap * (1 - Math.exp(-delta * 9))

      const arrived = shown > AT_GATE
      const letIn = films.current?.letIn
      const seconds = letIn ? letIn.length / LET_IN_FPS : 0
      const opening = phase.current === 'entering' || (phase.current === 'done' && clock > 0 && clock < seconds)
      const past = !opening && (phase.current === 'done' || phase.current === 'leaving')
      if (past && shown < 0.8) dispatch({ type: 'startAgain' })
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
      const hidden = cover === 1 && arrived
      const ready = glide !== undefined && (hidden ? glide.reach > 0 : glide.tick(shown * LAST))
      note({ now, spent, moving: scrolling && wasScrolling, position: shown * LAST, ready, letIn: opening ? layered : -1, refresh, glide })
      wasScrolling = scrolling

      alive = ready ? Math.min(1, alive + delta * 5) : 0
      canvas.current!.style.opacity = String(alive)
      if (ready) {
        crispWide = settle(crispWide, shown < 0.0005 ? 1 : 0, delta)
        crispGate = settle(crispGate, shown > 0.9995 ? 1 : 0, delta)
      } else {
        crispWide = 1
        crispGate = fade(0, 1, shown)
      }
      wide.current!.style.opacity = String(crispWide)
      gate.current!.style.opacity = String(crispGate)
      letInView.current!.style.opacity = String(cover < 0.004 ? 0 : cover > 0.996 ? 1 : cover)

      const box = canvas.current!
      const scale = Math.max(box.offsetWidth / WIDTH, box.offsetHeight / HEIGHT)
      const spot = project(poseAt(shown * LAST), VAN)
      const x = (spot[0] - 0.5) * WIDTH * scale + box.offsetWidth / 2
      const y = (spot[1] - 0.5) * HEIGHT * scale + box.offsetHeight / 2
      label.current!.style.transform = `translate(${x}px, ${y}px)`
      label.current!.style.opacity = phase.current === 'waiting' || phase.current === 'arriving' ? '1' : '0'
    }
    request = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(request)
  }, [dispatch, note, progress, running, still])

  return (
    <>
      <div className="film" data-live={live}>
        <img ref={wide} src="/film/wide.webp" width={2560} height={1440} fetchPriority="high" alt="A gated community at dusk seen from above, with three towers, courts, a pool and the main gate" />
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true" />
        <img ref={gate} src="/film/gate.webp" width={2560} height={1440} alt="" />
        <div className="film-let-in" ref={letInView}>
          <img src="/film/inside.webp" width={2560} height={1440} alt="" />
          <canvas ref={moving} width={WIDTH} height={HEIGHT} aria-hidden="true" />
        </div>
      </div>
      <div className="scene-label" ref={label} aria-hidden="true">
        <span>{text}</span>
      </div>
      {panel}
    </>
  )
}
