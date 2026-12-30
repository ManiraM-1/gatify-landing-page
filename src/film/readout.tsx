import { useCallback, useEffect, useRef, useState } from 'react'
import { GATE_AT } from './camera'
import type { Glide, Work } from './glide'

interface Note {
  now: number
  spent: number
  moving: boolean
  position: number
  behind: number
  ready: boolean
  letIn: number
  refresh: number
  glide?: Glide
}

const blank = () => ({ moved: 0, late: 0, held: 0, pause: 0, behind: 0, travel: 0, change: 0, step: 0, at: 0, letIn: -1, letInAt: 0, letInGap: 0, refresh: 0, chip: 'none', work: null as Work | null, decodes: 0, uploads: 0 })

export function useReadout() {
  const [shown, setShown] = useState(() => window.location.hash === '#readout')
  const text = useRef<HTMLPreElement>(null)
  const sums = useRef(blank())

  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (!event.shiftKey || event.code !== 'KeyR' || event.ctrlKey || event.metaKey || event.altKey) return
      sums.current = blank()
      setShown((value) => !value)
    }
    window.addEventListener('keydown', toggle)
    return () => window.removeEventListener('keydown', toggle)
  }, [])

  useEffect(() => {
    if (!shown) return
    const timer = window.setInterval(() => {
      const s = sums.current
      const share = (part: number) => `${((100 * part) / Math.max(1, s.moved)).toFixed(1)}%`
      if (!text.current) return
      text.current.textContent = [
        'Camera readout. Scroll for a while, then send a picture of this. Shift + R hides it.',
        `Screen refreshes a second: ${Math.round(1000 / (s.refresh || 16.7))}`,
        `Refreshes while the camera moved: ${s.moved}`,
        `Showed a still picture because the scene was still loading: ${share(s.held)}`,
        `Late refreshes: ${share(s.late)}`,
        `Longest pause while moving: ${Math.round(s.pause)} ms`,
        `Farthest the picture was behind the scroll: ${((100 * s.behind * 2) / GATE_AT).toFixed(0)}% of a screen`,
        `Unevenness of the steps: ${((100 * s.change) / Math.max(1e-6, s.travel)).toFixed(0)}%`,
        `Pictures loaded: ${Math.round((s.work?.loaded ?? 0) * 100)}% in ${(s.work?.seconds ?? 0).toFixed(1)} seconds, ${Math.round(s.work?.megabytes ?? 0)} MB kept ready`,
        `Pictures unpacked and sent while the camera moved: ${s.decodes} and ${s.uploads}`,
        `Let in, longest gap between pictures: ${Math.round(s.letInGap)} ms`,
        `Graphics: ${s.chip}`,
        `Window: ${window.innerWidth} x ${window.innerHeight} at ${window.devicePixelRatio}`,
      ].join('\n')
    }, 400)
    return () => window.clearInterval(timer)
  }, [shown])

  const note = useCallback(({ now, spent, moving, position, behind, ready, letIn, refresh, glide }: Note) => {
    const s = sums.current
    const step = Math.abs(position - s.at)
    s.at = position
    s.refresh = refresh
    if (glide) {
      const work = glide.work
      if (moving && s.work) {
        s.decodes += work.decodes - s.work.decodes
        s.uploads += work.uploads - s.work.uploads
      }
      s.chip = glide.chip
      s.work = work
    }
    if (moving) {
      s.moved += 1
      s.travel += step
      s.change += Math.abs(step - s.step)
      if (!ready) s.held += 1
      if (spent > refresh * 1.5) s.late += 1
      s.pause = Math.max(s.pause, spent)
      s.behind = Math.max(s.behind, behind)
    }
    s.step = moving ? step : 0
    if (letIn !== s.letIn) {
      if (letIn > 0 && s.letIn >= 0) s.letInGap = Math.max(s.letInGap, now - s.letInAt)
      s.letIn = letIn
      s.letInAt = now
    }
  }, [])

  return { note, panel: shown ? <pre className="film-readout" ref={text} /> : null }
}
