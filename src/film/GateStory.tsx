import { useCallback, useEffect, useRef, useState } from 'react'
import { useDemo } from '../demo/DemoContext'
import { PhoneFrame } from '../phone/PhoneFrame'
import { ResidentApp } from '../phone/ResidentApp'
import { CHAPTERS, type ScreenName } from '../story/chapters'
import { useReducedMotion } from '../story/usePreference'
import { GateFilm } from './GateFilm'
import '../story/story.css'
import './film.css'

const HOLD = 0.35
const GLIDE_SECONDS = 2.6
const OPENING = CHAPTERS[0]

export function GateStory() {
  const track = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const travelling = useRef(0)
  const still = useReducedMotion()
  const { state } = useDemo()
  const [visible, setVisible] = useState(true)
  const [screen, setScreen] = useState<ScreenName>('home')

  useEffect(() => {
    const element = track.current!
    const measure = () => {
      const box = element.getBoundingClientRect()
      const travel = box.height - window.innerHeight * (1 + HOLD)
      progress.current = Math.min(1, Math.max(0, -box.top / travel))
      setVisible(box.bottom > 40)
    }
    const stop = () => cancelAnimationFrame(travelling.current)
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    return () => {
      stop()
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [])

  const toGate = useCallback(() => {
    if (progress.current >= 1) return
    const element = track.current!
    const from = window.scrollY
    const top = element.getBoundingClientRect().top + from
    const to = top + element.offsetHeight - window.innerHeight * (1 + HOLD) + 2
    const seconds = still ? 0 : GLIDE_SECONDS * Math.max(0.35, 1 - progress.current)
    const begun = performance.now()
    const step = (now: number) => {
      const t = seconds === 0 ? 1 : Math.min(1, (now - begun) / 1000 / seconds)
      window.scrollTo({ top: from + (to - from) * t * t * (3 - 2 * t), behavior: 'instant' })
      if (t < 1) travelling.current = requestAnimationFrame(step)
    }
    cancelAnimationFrame(travelling.current)
    travelling.current = requestAnimationFrame(step)
  }, [still])

  return (
    <section className="story story--film" id="demo" ref={track} aria-label="A working demo of Gatify">
      <div className="stage">
        <GateFilm progress={progress} running={visible} still={still} toGate={toGate} />
        <div className="stage-layout">
          <div className="stage-copy">
            <div className="copy" data-active="true">
              <h1>{OPENING.title}</h1>
              <p>{OPENING.body}</p>
              <a className="button button--light" href="#waitlist">
                Join the waitlist
              </a>
            </div>
          </div>
          <div className="stage-phone">
            <PhoneFrame time={screen === 'book' && state.courtSlot ? state.courtSlot : '6:42'}>
              <ResidentApp screen={screen} onNavigate={setScreen} />
            </PhoneFrame>
          </div>
          <div className="stage-foot">
            <p>Demo society with made-up people. Scroll to go down to the gate.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
