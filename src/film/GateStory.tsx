import { useCallback, useEffect, useRef, useState } from 'react'
import { WAITLIST_LABEL } from '../contact'
import { useDemo } from '../demo/DemoContext'
import { PhoneFrame } from '../phone/PhoneFrame'
import { ResidentApp } from '../phone/ResidentApp'
import { CHAPTERS, type ScreenName } from '../story/chapters'
import { useReducedMotion } from '../story/usePreference'
import { GATE_AT, STOPS } from './camera'
import { GateFilm } from './GateFilm'
import '../story/story.css'
import './film.css'

const SPEED = 2 / GATE_AT
const HOLD = 0.4
const GLIDE_SECONDS = 2.6
const NAMES = ['The gate', 'The court', 'Repairs', 'Notices']
const STEPS = CHAPTERS.slice(0, STOPS.length)
const LENGTH = STOPS[STOPS.length - 1] * SPEED + HOLD * STOPS.length

const placeAt = (screens: number) => {
  let from = 0
  for (const stop of STOPS) {
    if (screens <= from + stop * SPEED) return Math.max(0, screens - from) / SPEED
    from += HOLD
    if (screens <= from + stop * SPEED) return stop
  }
  return STOPS[STOPS.length - 1]
}

const screensTo = (place: number) => place * SPEED + HOLD * STOPS.filter((stop) => stop < place).length

const chapterAt = (place: number) => STOPS.findIndex((stop, i) => i === STOPS.length - 1 || place <= (stop + STOPS[i + 1]) / 2)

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
      setChapter(chapterAt(progress.current))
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
      if (step >= 0) travelTo(STOPS[step])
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
                      {WAITLIST_LABEL}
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
              {NAMES.slice(0, STOPS.length).map((name, index) => (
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
