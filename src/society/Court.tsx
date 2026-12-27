import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Mesh } from 'three'
import { useDemo } from '../demo/DemoContext'
import type { SocietyAssets } from './loadSociety'
import { approach } from './motion'
import { NOT_MIRRORED, moverMaterial, plainMaterial, softShadowMaterial } from './materials'
import { sharedUniforms } from './uniforms'

const COURT_X = -27.7
const NET_Z = 26.25
const RALLY = 1.15

const shuttleMaterial = plainMaterial('#ffffff')

function PlayerShadows() {
  return [0.55, -0.55, 2.55, -2.55].map((turn) => (
    <group key={turn} rotation={[0, turn, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0.95]} material={softShadowMaterial} layers={NOT_MIRRORED} renderOrder={1}>
        <planeGeometry args={[1, 3]} />
      </mesh>
    </group>
  ))
}

export function Court({ assets, still }: { assets: SocietyAssets; still: boolean }) {
  const { state } = useDemo()
  const players = useRef<Group>(null)
  const near = useRef<Group>(null)
  const far = useRef<Group>(null)
  const nearArm = useRef<Group>(null)
  const farArm = useRef<Group>(null)
  const shuttle = useRef<Mesh>(null)
  const since = useRef(0)
  const booked = state.courtSlot !== null

  useFrame(({ clock }, delta) => {
    since.current = booked ? since.current + delta : 0
    const flicker = since.current > 0.25 && since.current < 0.36 ? 0.15 : 1
    const wanted = booked && since.current > 0.15 ? flicker * 0.62 : 0
    sharedUniforms.uCourt.value = approach(sharedUniforms.uCourt.value, wanted, booked ? 7 : 3, delta)

    if (!players.current) return
    const present = booked && since.current > 0.9
    players.current.visible = present
    if (!present) return
    const t = still ? 0.4 : clock.elapsedTime / RALLY
    const leg = Math.floor(t)
    const f = t - leg
    const aim = (n: number) => Math.sin(n * 2.4) * 2.1
    const from = aim(leg)
    const to = aim(leg + 1)
    const outward = leg % 2 === 0
    const zFrom = outward ? 4.6 : -4.6
    if (shuttle.current) {
      shuttle.current.position.set(from + (to - from) * f, 2 + Math.sin(f * Math.PI) * 2.6, zFrom * (1 - 2 * f))
    }
    const settle = Math.min(1, f * 1.4)
    const hitter = outward ? near.current : far.current
    const receiver = outward ? far.current : near.current
    if (hitter) hitter.position.x = from * (1 - settle * 0.5)
    if (receiver) receiver.position.x = aim(leg - 1) * 0.5 + (to - aim(leg - 1) * 0.5) * settle
    const swing = (arm: Group | null, hitting: boolean) => {
      if (!arm) return
      const s = hitting ? Math.max(0, 1 - f * 5) : Math.max(0, f * 5 - 4)
      arm.rotation.x = -0.9 + s * 1.9
    }
    swing(nearArm.current, outward)
    swing(farArm.current, !outward)
  })

  const { playerA, playerB, arm } = assets.parts
  return (
    <group ref={players} position={[COURT_X, 0.2, NET_Z]} visible={false}>
      <group ref={near} position={[0, 0, 4.8]} rotation={[0, Math.PI, 0]}>
        <PlayerShadows />
        <mesh geometry={playerA} material={moverMaterial} scale={1.1} />
        <group ref={nearArm} position={[0.25, 1.5, 0]}>
          <mesh geometry={arm} material={moverMaterial} scale={1.25} />
        </group>
      </group>
      <group ref={far} position={[0, 0, -4.8]}>
        <PlayerShadows />
        <mesh geometry={playerB} material={moverMaterial} scale={1.1} />
        <group ref={farArm} position={[0.25, 1.5, 0]}>
          <mesh geometry={arm} material={moverMaterial} scale={1.25} />
        </group>
      </group>
      <mesh ref={shuttle} material={shuttleMaterial}>
        <sphereGeometry args={[0.11, 8, 6]} />
      </mesh>
    </group>
  )
}
