import { useCallback, useEffect, useRef, useState } from 'react'
import { useDemo } from '../demo/DemoContext'
import { PhoneFrame } from '../phone/PhoneFrame'
import { ResidentApp } from '../phone/ResidentApp'
import { CHAPTERS, type ScreenName } from '../story/chapters'
import { useReducedMotion } from '../story/usePreference'
import { COURT_AT, GATE_AT } from './camera'
import { GateFilm } from './GateFilm'
import '../story/story.css'
import './film.css'

const SPEED = 2 / GATE_AT
const HOLD = 0.4
const GLIDE_SECONDS = 2.6
const NAMES = ['The gate', 'The court']
const STEPS = CHAPTERS.slice(0, NAMES.length)
const REST = [GATE_AT, COURT_AT]
const LENGTH = COURT_AT * SPEED + HOLD * 2

const placeAt = (screens: number) => {
  const gate = GATE_AT * SPEED
  if (screens <= gate) return Math.max(0, screens) / SPEED
  return Math.min(COURT_AT, GATE_AT + Math.max(0, screens - gate - HOLD) / SPEED)
}

const screensTo = (place: number) => place * SPEED + (place > GATE_AT ? HOLD : 0)

export function GateStory() {
  const track = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const travelling = useRef(0)
  const still = useReducedMotion()
  const { state } = useDemo()
  const [visible, setVisible] = useState(true)
  const [chapter, setChapter] = useState(0)
  const [screen, setScreen] = useState<ScreenName>('home')

  useEffect(() => {
    const element = track.current!
    const measure = () => {
      const box = element.getBoundingClientRect()
      progress.current = placeAt(-box.top / element.querySelector<HTMLElement>('.stage')!.offsetHeight)
      setChapter(progress.current > (GATE_AT + COURT_AT) / 2 ? 1 : 0)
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

  useEffect(() => setScreen(STEPS[chapter].screen), [chapter])

  const travelTo = useCallback(
    (place: number) => {
      const element = track.current!
      const from = window.scrollY
      const top = element.getBoundingClientRect().top + from
      const to = top + screensTo(place) * element.querySelector<HTMLElement>('.stage')!.offsetHeight + 2
      const share = Math.min(1, Math.abs(place - progress.current) / GATE_AT)
      const seconds = still ? 0 : GLIDE_SECONDS * Math.max(0.35, share)
      const begun = performance.now()
      const step = (now: number) => {
        const t = seconds === 0 ? 1 : Math.min(1, (now - begun) / 1000 / seconds)
        window.scrollTo({ top: from + (to - from) * t * t * (3 - 2 * t), behavior: 'instant' })
        if (t < 1) travelling.current = requestAnimationFrame(step)
      }
      cancelAnimationFrame(travelling.current)
      travelling.current = requestAnimationFrame(step)
    },
    [still],
  )

  const toGate = useCallback(() => {
    if (progress.current < GATE_AT) travelTo(GATE_AT)
  }, [travelTo])

  const goToScreen = useCallback(
    (next: ScreenName) => {
      setScreen(next)
      const step = STEPS.findIndex((item) => item.screen === next)
      if (step >= 0) travelTo(REST[step])
    },
    [travelTo],
  )

  return (
    <section className="story story--film" id="demo" ref={track} style={{ height: `${(LENGTH + 1) * 100}vh` }} aria-label="A working demo of Gatify">
      <div className="stage">
        <GateFilm progress={progress} running={visible} still={still} chapter={chapter} toGate={toGate} />
        <div className="stage-layout">
          <div className="stage-copy">
            {STEPS.map((item, index) => {
              const Title = index === 0 ? 'h1' : 'h2'
              return (
                <div key={item.id} className="copy" data-active={index === chapter}>
                  <Title>{item.title}</Title>
                  <p>{item.body}</p>
                  {index === 0 && (
                    <a className="button button--light" href="#waitlist" tabIndex={chapter === 0 ? 0 : -1}>
                      Join the waitlist
                    </a>
                  )}
                </div>
              )
            })}
          </div>
          <div className="stage-phone">
            <PhoneFrame time={screen === 'book' && state.courtSlot ? state.courtSlot : '6:42'}>
              <ResidentApp screen={screen} onNavigate={goToScreen} />
            </PhoneFrame>
          </div>
          <div className="stage-foot">
            <ol>
              {NAMES.map((name, index) => (
                <li key={name}>
                  <button type="button" aria-current={index === chapter ? 'step' : undefined} onClick={() => goToScreen(STEPS[index].screen)}>
                    {name}
                  </button>
                </li>
              ))}
            </ol>
            <p>Demo society with made-up people. Scroll to move through it.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
