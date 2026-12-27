export function approach(value: number, target: number, speed: number, delta: number): number {
  const next = value + (target - value) * (1 - Math.exp(-speed * delta))
  return Math.abs(target - next) < 0.0005 ? target : next
}

export function ease(t: number): number {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}
