import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { useDemo } from '../demo/DemoContext'
import { approach } from './motion'
import { sharedUniforms } from './uniforms'

export function StreetLight({ still }: { still: boolean }) {
  const { state } = useDemo()
  const since = useRef(0)

  useFrame(({ clock }, delta) => {
    let target = 0
    let speed = 14
    if (state.light === 'fixed') {
      since.current += delta
      const t = since.current
      target = still || t > 0.9 ? 1 : Math.sin(t * 46) > 0.1 ? 0.75 : 0.06
      speed = t > 0.9 ? 5 : 40
    } else {
      since.current = 0
      const beat = clock.elapsedTime % 4.6
      if (!still && state.light === 'broken' && beat > 4.3 && Math.sin(beat * 60) > 0.2) target = 0.16
    }
    sharedUniforms.uLamp.value = approach(sharedUniforms.uLamp.value, target, speed, delta)
  })
  return null
}
