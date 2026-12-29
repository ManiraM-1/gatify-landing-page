import data from './posts.json'
import { project, rightOf, type Pose } from './camera'

type Spot = [number, number]

interface Shape {
  box: boolean
  at?: number[]
  low: number | number[]
  high: number | number[]
  wide?: number
  thin?: number
  from?: number
  to?: number
  under?: boolean
  head?: boolean
}

export interface Outline {
  index: number
  from: number
  to: number
  box: boolean
  low: number[]
  high: number[]
  bounds: [number, number, number, number]
  sides: Float32Array
}

export const MOST_SIDES = 8
export const FIRST_POST_KEY = data.first
export const POST_COUNT = data.shapes.length
export const POST_CELLS = 48
const SHAPES = data.shapes as Shape[]
const EDGE = 1.5

export const COVER = `
uniform vec3 sides[${MOST_SIDES}];
float cover(vec2 p) {
  float inside = 1e4;
  for (int i = 0; i < ${MOST_SIDES}; i++) inside = min(inside, dot(sides[i], vec3(p, 1.0)));
  return clamp(inside + 0.5, 0.0, 1.0);
}`

function hull(points: Spot[]): Spot[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (list: Spot[]) => {
    const kept: Spot[] = []
    for (const p of list) {
      while (kept.length > 1) {
        const [a, b] = kept.slice(-2)
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break
        kept.pop()
      }
      kept.push(p)
    }
    return kept.slice(0, -1)
  }
  return [...half(sorted), ...half(sorted.reverse())]
}

function corners({ box, at, low, high, wide = 0, thin = 0 }: Shape, pose: Pose): number[][] {
  if (box) {
    const [a, b] = [low as number[], high as number[]]
    return Array.from({ length: 8 }, (_, i) => [i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]])
  }
  const [x, y] = at!
  const right = rightOf(pose)
  const length = Math.hypot(right[0], right[1])
  const side = [right[0] / length, right[1] / length]
  return [[low as number, wide], [high as number, thin]].flatMap(([z, r]) => [-r, r].map((s) => [x + side[0] * s, y + side[1] * s, z]))
}

export function outlines(pose: Pose, view: number[], width: number, height: number): Outline[] {
  const found: Outline[] = []
  const order = SHAPES.map((_, index) => index)
  SHAPES.forEach(({ under, low }, index) => {
    if (under && pose.eye[2] < (low as number[])[2]) order.splice(index, 2, index + 1, index)
  })
  order.forEach((index) => {
    const shape = SHAPES[index]
    const points = corners(shape, pose).map((corner) => project(pose, corner as [number, number, number]))
    if (points.some(([, , depth]) => depth < 0.5)) return
    const spots = points.map(([u, v]): Spot => [((u - view[0]) / view[2]) * width, ((v - view[1]) / view[3]) * height])
    const xs = spots.map(([x]) => x)
    const ys = spots.map(([, y]) => y)
    const bounds: Outline['bounds'] = [Math.min(...xs) - EDGE, Math.min(...ys) - EDGE, Math.max(...xs) + EDGE, Math.max(...ys) + EDGE]
    if (bounds[2] < 0 || bounds[3] < 0 || bounds[0] > width || bounds[1] > height) return
    const ring = hull(spots)
    const sides = new Float32Array(MOST_SIDES * 3)
    for (let i = 0; i < MOST_SIDES; i++) {
      const [a, b] = [ring[i % ring.length], ring[(i + 1) % ring.length]]
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const across = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length]
      sides.set([...across, -(across[0] * a[0] + across[1] * a[1])], i * 3)
    }
    const { box, at = [0, 0], low, high, wide = 0, thin = 0 } = shape
    found.push({
      index,
      from: shape.from ?? FIRST_POST_KEY,
      to: shape.to ?? Infinity,
      box,
      low: box ? (low as number[]) : [at[0], at[1], low as number],
      high: box ? (high as number[]) : [wide, thin, high as number],
      bounds,
      sides,
    })
  })
  return found
}
