import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { WAITLIST_LABEL } from '../contact'
import { useDemo } from '../demo/DemoContext'
import { sceneLabel } from '../demo/wording'
import { PhoneFrame } from '../phone/PhoneFrame'
import { ResidentApp } from '../phone/ResidentApp'
import { CHAPTERS } from './chapters'
import { SceneBoundary } from './SceneBoundary'
import { canRunScene, useReducedMotion } from './usePreference'
import { useStoryScroll } from './useStoryScroll'
import './story.css'

const SocietyCanvas = lazy(() => import('../society/SocietyCanvas'))

const CHAPTER_NAMES = ['The gate', 'The court', 'Repairs', 'Notices']

export function Story() {
  const track = useRef<HTMLElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const { state } = useDemo()
  const { progress, chapter, visible, goTo, goToScreen } = useStoryScroll(track)
  const still = useReducedMotion()
  const [sceneWanted, setSceneWanted] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const markReady = useCallback(() => setSceneReady(true), [])

  useEffect(() => {
    const timer = setTimeout(() => setSceneWanted(canRunScene()), 60)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="story" id="demo" ref={track} aria-label="A working demo of Gatify">
      <div className="stage" data-chapter={chapter} data-live={sceneReady}>
        <picture className="stage-still">
          <source media="(max-width: 899px)" srcSet="/scene/evening-tall.webp" />
          <img src="/scene/evening-wide.webp" alt="A gated community at dusk, with three towers, villas, a pool, badminton courts and the main gate" />
        </picture>
        {sceneWanted && (
          <div className="stage-scene">
            <SceneBoundary>
              <Suspense fallback={null}>
                <SocietyCanvas progress={progress} label={label} chapter={chapter} running={visible} still={still} onReady={markReady} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
        {sceneReady && (
          <div className="scene-label" ref={label} aria-hidden="true">
            <span>{sceneLabel(chapter, state)}</span>
          </div>
        )}
        <div className="stage-layout">
          <div className="stage-copy">
            {CHAPTERS.map((item, index) => {
              const Title = index === 0 ? 'h1' : 'h2'
              return (
                <div key={item.id} className="copy" data-active={index === chapter}>
                  <Title>{item.title}</Title>
                  <p className="copy-body">{item.body}</p>
                  {item.short && <p className="copy-short">{item.short}</p>}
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
            <PhoneFrame time={chapter === 1 && state.courtSlot ? state.courtSlot : '6:42'}>
              <ResidentApp screen={CHAPTERS[chapter].screen} onNavigate={goToScreen} />
            </PhoneFrame>
          </div>
          <div className="stage-foot">
            <ol>
              {CHAPTER_NAMES.map((name, index) => (
                <li key={name}>
                  <button type="button" aria-current={index === chapter ? 'step' : undefined} onClick={() => goTo(index)}>
                    {name}
                  </button>
                </li>
              ))}
            </ol>
            <p>Demo society with made-up people. Drag to look around.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
