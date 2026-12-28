import { useEffect, useRef, useState, type RefObject } from 'react'
import { useDemo } from '../demo/DemoContext'
import { sceneLabel } from '../demo/wording'
import { Clip, canPlayClips } from './clip'
import vanPath from './vanPath.json'

const GLIDE = '/film/glide.ivf'
const LET_IN = '/film/let-in.ivf'
const LET_IN_FPS = 25
const PART = { left: 768, top: 200, width: 672, height: 880 }
const WIDTH = 1920
const HEIGHT = 1080
const AT_GATE = 0.985

interface Props {
  progress: RefObject<number>
  running: boolean
  still: boolean
  toGate: () => void
}

const fade = (from: number, to: number, value: number) => Math.min(1, Math.max(0, (value - from) / (to - from)))

export function GateFilm({ progress, running, still, toGate }: Props) {
  const { state, dispatch } = useDemo()
  const canvas = useRef<HTMLCanvasElement>(null)
  const wide = useRef<HTMLImageElement>(null)
  const gate = useRef<HTMLImageElement>(null)
  const inside = useRef<HTMLImageElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const [clips, setClips] = useState<{ glide: Clip; letIn: Clip } | null>(null)
  const phase = useRef(state.gate)
  phase.current = state.gate
  const text = sceneLabel(0, state)

  useEffect(() => {
    if (still) return
    let open = true
    let loaded: { glide: Clip; letIn: Clip } | null = null
    canPlayClips()
      .then(async (able) => {
        if (!able || !open) return
        const glide = await Clip.load(GLIDE)
        const letIn = await Clip.load(LET_IN)
        loaded = { glide, letIn }
        if (open) setClips(loaded)
        else [glide, letIn].forEach((clip) => clip.close())
      })
      .catch(() => undefined)
    return () => {
      open = false
      loaded?.glide.close()
      loaded?.letIn.close()
    }
  }, [still])

  useEffect(() => {
    if (state.gate === 'entering' || state.gate === 'leaving') toGate()
  }, [state.gate, toGate])

  useEffect(() => {
    if (!running) return
    const pen = canvas.current!.getContext('2d', { alpha: false })!
    let shown = progress.current
    let heading = 1
    let clock = 0
    let cover = 0
    let parked = 0
    let last = performance.now()
    let request = 0
    let drawn = ''

    const draw = (now: number) => {
      request = requestAnimationFrame(draw)
      const delta = Math.min(0.1, (now - last) / 1000)
      last = now
      const wanted = progress.current
      const gap = wanted - shown
      if (Math.abs(gap) > 0.0004) heading = Math.sign(gap)
      shown = still ? Math.round(wanted) : Math.abs(gap) < 0.0004 ? wanted : shown + gap * (1 - Math.exp(-delta * 9))

      const arrived = shown > AT_GATE
      const letIn = clips?.letIn
      const seconds = letIn ? letIn.length / LET_IN_FPS : 0
      const opening = phase.current === 'entering' || (phase.current === 'done' && clock > 0 && clock < seconds)
      const past = !opening && (phase.current === 'done' || phase.current === 'leaving')
      if (past && shown < 0.8) dispatch({ type: 'startAgain' })
      if (opening && arrived) clock = Math.min(clock + delta, seconds || 9)
      if (phase.current === 'waiting' || phase.current === 'arriving') clock = 0

      const glide = clips?.glide
      const lastPart = letIn ? letIn.length - 1 : 0
      const covering = (opening && clock > 0) || past
      cover += ((covering && shown > 0.96 ? 1 : 0) - cover) * (1 - Math.exp(-delta * (opening ? 30 : 7)))

      const picture = glide?.at(shown * (glide.length - 1), heading)
      const resting = Math.abs(gap) < 0.0004
      const key = `${shown.toFixed(4)}|${clock.toFixed(3)}|${cover.toFixed(3)}|${picture?.width}`
      if (picture && (key !== drawn || !resting)) {
        drawn = key
        pen.globalAlpha = 1
        pen.drawImage(picture, 0, 0, WIDTH, HEIGHT)
        const part = cover > 0.01 && letIn ? letIn.at(opening ? clock * LET_IN_FPS : lastPart, 1) : null
        if (part) {
          pen.globalAlpha = Math.min(1, cover * 1.02)
          pen.drawImage(part, PART.left, PART.top, PART.width, PART.height)
        }
      }

      const ready = glide && picture ? 1 : 0
      canvas.current!.style.opacity = String(ready)
      const crispWide = 1 - fade(0, ready ? 0.006 : 1, shown)
      const crispGate = fade(ready ? 0.996 : 0, 1, shown) * (ready ? 1 - Math.min(1, cover * 8) : 1)
      wide.current!.style.opacity = String(ready ? crispWide : 1)
      gate.current!.style.opacity = String(crispGate)
      const parking = (past && cover > 0.97) || (!ready && (past || (opening && clock > 0)))
      parked = parking ? Math.min(1, parked + delta * 3) : cover < 0.5 || opening ? 0 : parked
      inside.current!.style.opacity = String(parked * fade(ready ? 0.996 : 0.97, 1, shown))

      const box = canvas.current!
      const scale = Math.max(box.offsetWidth / WIDTH, box.offsetHeight / HEIGHT)
      const spot = vanPath[Math.round(shown * (vanPath.length - 1))]
      const x = (spot[0] - 0.5) * WIDTH * scale + box.offsetWidth / 2
      const y = (spot[1] - 0.5) * HEIGHT * scale + box.offsetHeight / 2
      label.current!.style.transform = `translate(${x}px, ${y}px)`
      label.current!.style.opacity = phase.current === 'waiting' || phase.current === 'arriving' ? '1' : '0'
    }
    request = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(request)
  }, [clips, dispatch, progress, running, still])

  return (
    <>
      <div className="film" data-live={clips !== null}>
        <img ref={wide} src="/film/wide.webp" width={2560} height={1440} fetchPriority="high" alt="A gated community at dusk seen from above, with three towers, courts, a pool and the main gate" />
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true" />
        <img ref={gate} src="/film/gate.webp" width={2560} height={1440} alt="" />
        <img ref={inside} src="/film/inside.webp" width={2560} height={1440} alt="" />
      </div>
      <div className="scene-label" ref={label} aria-hidden="true">
        <span>{text}</span>
      </div>
    </>
  )
}
