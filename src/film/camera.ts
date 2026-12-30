import data from './camera.json'

export type Vector = [number, number, number]

export interface Pose {
  eye: Vector
  turn: number[]
  zoom: number
  centre: [number, number]
}

export interface Shift {
  plane: Float32Array
  depth: Float32Array
}

const ASPECT = 16 / 9
export const LAST = data.last

export interface Key {
  at: number
  near: number
  pose: Pose
}

function toPose(v: number[]): Pose {
  const length = Math.hypot(v[3], v[4], v[5], v[6])
  const [w, x, y, z] = v.slice(3, 7).map((value) => value / length)
  return {
    eye: [v[0], v[1], v[2]],
    turn: [
      1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y),
      2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x),
      2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y),
    ],
    zoom: 0.5 / Math.tan((v[7] * Math.PI) / 360),
    centre: [0.5 + v[8], 0.5 + v[9]],
  }
}

export const KEYS: Key[] = data.keys.map(([at, near, ...pose]) => ({ at, near, pose: toPose(pose) }))

export const GONE = 1
export const LIT = 2
export const FIXED = 4

export interface Layer {
  pictures: number[][]
  depths: number[][]
}

export interface Scene {
  name: string
  from: number
  to: number
  layers: Layer[]
}

export const SCENES: Scene[] = data.scenes
export const GATE_AT = data.stops[0]
export const COURT_AT = data.stops[1]
export const REPAIR_AT = data.stops[2]
export const NOTICE_AT = data.stops[3]
export const STOPS = data.stops

export function poseAt(position: number): Pose {
  const at = Math.min(LAST, Math.max(0, position)) * data.fine
  const from = Math.min(Math.floor(at), LAST * data.fine - 1)
  const part = at - from
  return toPose(
    Array.from({ length: data.size }, (_, i) => {
      const a = data.path[from * data.size + i]
      return a + (data.path[(from + 1) * data.size + i] - a) * part
    }),
  )
}

function toScreen(pose: Pose, world: Vector): Vector {
  const r = pose.turn
  const x = r[0] * world[0] + r[3] * world[1] + r[6] * world[2]
  const y = r[1] * world[0] + r[4] * world[1] + r[7] * world[2]
  const depth = -(r[2] * world[0] + r[5] * world[1] + r[8] * world[2])
  return [(x * pose.zoom) / ASPECT + pose.centre[0] * depth, -y * pose.zoom + pose.centre[1] * depth, depth]
}

function ray(pose: Pose, u: number, v: number, w: number): Vector {
  const r = pose.turn
  const x = ((u - pose.centre[0] * w) * ASPECT) / pose.zoom
  const y = -(v - pose.centre[1] * w) / pose.zoom
  return [r[0] * x + r[1] * y - r[2] * w, r[3] * x + r[4] * y - r[5] * w, r[6] * x + r[7] * y - r[8] * w]
}

export function shiftFrom(target: Pose, { pose, near }: Key): Shift {
  const columns = [ray(target, 1, 0, 0), ray(target, 0, 1, 0), ray(target, 0, 0, 1)].map((column) => toScreen(pose, column))
  const move = target.eye.map((value, i) => (value - pose.eye[i]) / near) as Vector
  return { plane: new Float32Array(columns.flat()), depth: new Float32Array(toScreen(pose, move)) }
}

export function project(pose: Pose, point: Vector): Vector {
  const [x, y, depth] = toScreen(pose, point.map((value, i) => value - pose.eye[i]) as Vector)
  return [x / depth, y / depth, depth]
}

export function rays(pose: Pose): Float32Array {
  return new Float32Array([ray(pose, 1, 0, 0), ray(pose, 0, 1, 0), ray(pose, 0, 0, 1)].flat())
}

export function rightOf({ turn }: Pose): Vector {
  return [turn[0], turn[3], turn[6]]
}

export function across(from: Pose, to: Pose, point: Vector, facing: Vector): Float32Array {
  const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const apart = from.eye.map((value, i) => value - to.eye[i]) as Vector
  const reach = dot(facing, point.map((value, i) => value - from.eye[i]) as Vector)
  const columns = [ray(from, 1, 0, 0), ray(from, 0, 1, 0), ray(from, 0, 0, 1)].map((sight) => {
    const lean = dot(facing, sight)
    return toScreen(to, sight.map((value, i) => value * reach + apart[i] * lean) as Vector)
  })
  return new Float32Array(columns.flat())
}
