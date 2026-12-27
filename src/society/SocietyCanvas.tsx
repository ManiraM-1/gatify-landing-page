import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useState, type RefObject } from 'react'
import { useDemo } from '../demo/DemoContext'
import { Buildings } from './Buildings'
import { CameraRig } from './CameraRig'
import { Court } from './Court'
import { Gate } from './Gate'
import { loadSociety, type SocietyAssets } from './loadSociety'
import { approach } from './motion'
import { StreetLight } from './StreetLight'
import { sharedUniforms } from './uniforms'
import { VisitorVehicle } from './VisitorVehicle'

interface Props {
  progress: RefObject<number>
  label: RefObject<HTMLDivElement | null>
  chapter: number
  running: boolean
  still: boolean
  onReady: () => void
}

function TowerHighlight({ on }: { on: boolean }) {
  useFrame((_, delta) => {
    sharedUniforms.uTowerB.value = approach(sharedUniforms.uTowerB.value, on ? 1 : 0, 3, delta)
  })
  return null
}

function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(onReady))
    return () => cancelAnimationFrame(frame)
  }, [onReady])
  return null
}

export default function SocietyCanvas({ progress, label, chapter, running, still, onReady }: Props) {
  const { state } = useDemo()
  const [assets, setAssets] = useState<SocietyAssets | null>(null)
  const small = window.innerWidth < 900

  useEffect(() => {
    let current = true
    loadSociety().then(
      (loaded) => current && setAssets(loaded),
      () => undefined,
    )
    return () => {
      current = false
    }
  }, [])

  return (
    <Canvas
      flat
      dpr={[1, small ? 1.5 : 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: 16.5, near: 20, far: 900, position: [-90, 110, 270] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      {assets && (
        <>
          <hemisphereLight args={['#93a6ec', '#5a4a4a', 1.5]} />
          <directionalLight position={[-40, 60, 60]} color="#b9c6ff" intensity={1.1} />
          <directionalLight position={[50, 30, 10]} color="#ffc48f" intensity={0.8} />
          <Buildings assets={assets} />
          <Gate assets={assets} />
          <VisitorVehicle assets={assets} still={still} />
          <Court assets={assets} still={still} />
          <StreetLight still={still} />
          <TowerHighlight on={chapter === 3 && !state.noticeRead} />
          <CameraRig progress={progress} label={label} still={still} />
          <ReadySignal onReady={onReady} />
        </>
      )}
    </Canvas>
  )
}
