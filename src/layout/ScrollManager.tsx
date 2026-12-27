import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

const OLD_LINKS: Record<string, string> = {
  problem: 'demo',
  solution: 'pass',
  journey: 'founder',
  vision: 'demo',
}

export function ScrollManager() {
  const { hash, pathname, key } = useLocation()
  const arrived = useRef(false)

  useEffect(() => {
    const behavior = arrived.current ? 'auto' : 'instant'
    arrived.current = true
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const id = hash.slice(1)
    const frame = requestAnimationFrame(() => {
      document.getElementById(OLD_LINKS[id] ?? id)?.scrollIntoView({ behavior })
    })
    return () => cancelAnimationFrame(frame)
  }, [hash, pathname, key])

  return null
}
