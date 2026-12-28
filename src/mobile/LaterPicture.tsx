import { useEffect, useRef, useState } from 'react'
import { sceneSource, type SceneName } from './scenes'

export function LaterPicture({ name, alt }: { name: SceneName; alt: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '90% 0px' },
    )
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={frame} className="m-later">
      {near && <img {...sceneSource(name)} alt={alt} />}
    </div>
  )
}
