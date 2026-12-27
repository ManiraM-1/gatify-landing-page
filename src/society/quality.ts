import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

export interface Quality {
  name: string
  sharpness: number
  detail: number
  mirror: number
  mirrorEvery: number
  blur: boolean
}

export const LEVELS: Quality[] = [
  { name: 'full', sharpness: 1.75, detail: 2, mirror: 0.5, mirrorEvery: 1, blur: true },
  { name: 'balanced', sharpness: 1.25, detail: 2, mirror: 0.4, mirrorEvery: 2, blur: true },
  { name: 'light', sharpness: 1.25, detail: 1, mirror: 0, mirrorEvery: 0, blur: false },
  { name: 'smallest', sharpness: 1, detail: 0, mirror: 0, mirrorEvery: 0, blur: false },
]

const SLOW_FRAME = 1 / 42
const ENOUGH_FRAMES = 75
const ENOUGH_SECONDS = 3
const FEWEST_FRAMES = 6

const requested = LEVELS.findIndex((level) => level.name === new URLSearchParams(window.location.search).get('quality'))

export function firstLevel(): number {
  if (requested >= 0) return requested
  return window.innerWidth >= 900 ? 0 : 1
}

export function QualityWatch({ level, onSlow }: { level: number; onSlow: () => void }) {
  const seen = useRef<number[]>([])

  useFrame((_, delta) => {
    if (requested >= 0 || level === LEVELS.length - 1) return
    seen.current.push(delta)
    const count = seen.current.length
    const seconds = seen.current.reduce((sum, value) => sum + value, 0)
    if (count < ENOUGH_FRAMES && (seconds < ENOUGH_SECONDS || count < FEWEST_FRAMES)) return
    const middle = seen.current.sort((a, b) => a - b)[Math.floor(count / 2)]
    seen.current = []
    if (middle > SLOW_FRAME) onSlow()
  })
  return null
}
