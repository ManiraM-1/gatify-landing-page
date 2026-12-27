import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { CHAPTERS, type ScreenName } from './chapters'

export function useStoryScroll(track: RefObject<HTMLElement | null>) {
  const progress = useRef(0)
  const [chapter, setChapter] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const element = track.current
    if (!element) return
    const measure = () => {
      const box = element.getBoundingClientRect()
      const travel = box.height - window.innerHeight
      const done = travel > 0 ? Math.min(1, Math.max(0, -box.top / travel)) : 0
      progress.current = done * (CHAPTERS.length - 1)
      setChapter(Math.round(progress.current))
      setVisible(box.bottom > 40)
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [track])

  const goTo = useCallback(
    (index: number) => {
      const element = track.current
      if (!element) return
      const top = element.getBoundingClientRect().top + window.scrollY
      const travel = element.offsetHeight - window.innerHeight
      window.scrollTo({ top: top + (travel * index) / (CHAPTERS.length - 1) })
    },
    [track],
  )

  const goToScreen = useCallback(
    (screen: ScreenName) => goTo(CHAPTERS.findIndex((item) => item.screen === screen)),
    [goTo],
  )

  return { progress, chapter, visible, goTo, goToScreen }
}
