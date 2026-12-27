import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { CHAPTERS, type Shot } from '../story/chapters'
import { approach, ease, lerp } from './motion'
import { focusUniforms, sharedUniforms } from './uniforms'

interface Props {
  progress: RefObject<number>
  label: RefObject<HTMLDivElement | null>
  still: boolean
}

function blend(a: Shot, b: Shot, t: number): Shot {
  return {
    target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
    turn: lerp(a.turn, b.turn, t),
    tilt: lerp(a.tilt, b.tilt, t),
    distance: lerp(a.distance, b.distance, t),
    keep: [lerp(a.keep[0], b.keep[0], t), lerp(a.keep[1], b.keep[1], t), lerp(a.keep[2], b.keep[2], t)],
    shift: lerp(a.shift ?? 0, b.shift ?? 0, t),
  }
}

export function CameraRig({ progress, label, still }: Props) {
  const { gl, size, camera } = useThree()
  const drag = useRef({ active: false, x: 0, y: 0, turn: 0, tilt: 0, wantTurn: 0, wantTilt: 0 })
  const smooth = useRef(0)
  const arrive = useRef(still ? 1 : 0)
  const point = useRef(new Vector3())
  const wide = size.width >= 900

  useEffect(() => {
    const element = gl.domElement
    const d = drag.current
    const down = (event: PointerEvent) => {
      d.active = true
      d.x = event.clientX
      d.y = event.clientY
    }
    const move = (event: PointerEvent) => {
      if (!d.active) return
      d.wantTurn = MathUtils.clamp(d.wantTurn - (event.clientX - d.x) * 0.16, -55, 55)
      d.wantTilt = MathUtils.clamp(d.wantTilt + (event.clientY - d.y) * 0.1, -12, 28)
      d.x = event.clientX
      d.y = event.clientY
    }
    const up = () => {
      d.active = false
    }
    element.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      element.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl])

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1)
    const view = camera as PerspectiveCamera
    sharedUniforms.uTime.value = still ? 0 : clock.elapsedTime

    smooth.current = still ? Math.round(progress.current) : approach(smooth.current, progress.current, 6, delta)
    arrive.current = approach(arrive.current, 1, 1.5, delta)
    const last = CHAPTERS.length - 1
    const from = Math.min(last, Math.floor(smooth.current))
    const to = Math.min(last, from + 1)
    const pick = wide ? 'wide' : 'tall'
    const shot = blend(CHAPTERS[from][pick], CHAPTERS[to][pick], ease((smooth.current - from - 0.12) / 0.76))

    const d = drag.current
    if (!d.active) {
      d.wantTurn = approach(d.wantTurn, 0, 0.35, delta)
      d.wantTilt = approach(d.wantTilt, 0, 0.35, delta)
    }
    d.turn = approach(d.turn, d.wantTurn, 7, delta)
    d.tilt = approach(d.tilt, d.wantTilt, 7, delta)

    const drift = still ? 0 : Math.sin(clock.elapsedTime * 0.11) * 5
    const turn = MathUtils.degToRad(shot.turn + d.turn + drift - (1 - arrive.current) * 16)
    const tilt = MathUtils.degToRad(MathUtils.clamp(shot.tilt + d.tilt + (1 - arrive.current) * 9, 7, 72))
    const aspect = size.width / size.height
    const fit = wide ? Math.max(1, 1.6 / aspect) : Math.max(0.9, 1.05 / aspect)
    const reach = shot.distance * fit * (1 + (1 - arrive.current) * 0.14)
    view.position.set(
      shot.target[0] + Math.sin(turn) * Math.cos(tilt) * reach,
      shot.target[1] + Math.sin(tilt) * reach,
      shot.target[2] + Math.cos(turn) * Math.cos(tilt) * reach,
    )
    view.lookAt(...shot.target)
    const { width, height } = size
    const room = MathUtils.clamp((width - 1000) / 400, 0, 1)
    if (wide) view.setViewOffset(width, height, -width * (shot.shift ?? 0) * room, -height * 0.05, width, height)
    else view.setViewOffset(width, height, 0, -height * 0.12, width, height)
    view.updateMatrixWorld()
    focusUniforms.uFocus.value = reach
    focusUniforms.uKeep.value.set(...shot.keep)

    if (label.current) {
      const nearest = Math.round(smooth.current)
      const [x, y, z] = CHAPTERS[nearest].labelAt
      point.current.set(x, y, z).project(view)
      const calm = 1 - Math.min(1, Math.abs(smooth.current - nearest) * 5)
      label.current.style.opacity = String(calm * arrive.current)
      const left = ((point.current.x + 1) / 2) * width
      const top = ((1 - point.current.y) / 2) * height
      const half = (label.current.firstElementChild as HTMLElement).offsetWidth / 2 + 12
      const edge = wide ? width - Math.max(40, (width - 1480) / 2) - 335 * Math.min(1, width / 1180) : width
      const nudge = MathUtils.clamp(left, half, edge - half) - left
      label.current.style.transform = `translate(${left}px, ${top}px)`
      label.current.style.setProperty('--nudge', `${nudge}px`)
    }
  })
  return null
}
