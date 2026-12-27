import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from 'three'

const SIZE = 256

function randomFrom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function addLayer(target: Float32Array, cells: number, strength: number, random: () => number) {
  const grid = Float32Array.from({ length: cells * cells }, random)
  const step = cells / SIZE
  for (let y = 0; y < SIZE; y++) {
    const row = Math.floor(y * step)
    const fy = y * step - row
    const sy = fy * fy * (3 - 2 * fy)
    for (let x = 0; x < SIZE; x++) {
      const column = Math.floor(x * step)
      const fx = x * step - column
      const sx = fx * fx * (3 - 2 * fx)
      const right = (column + 1) % cells
      const below = ((row + 1) % cells) * cells
      const top = grid[row * cells + column] * (1 - sx) + grid[row * cells + right] * sx
      const bottom = grid[below + column] * (1 - sx) + grid[below + right] * sx
      target[y * SIZE + x] += (top * (1 - sy) + bottom * sy) * strength
    }
  }
}

function layered(cells: number, layers: number, seed: number): Float32Array {
  const values = new Float32Array(SIZE * SIZE)
  const random = randomFrom(seed)
  let total = 0
  for (let i = 0; i < layers; i++) {
    const strength = 0.55 ** i
    addLayer(values, cells * 2 ** i, strength, random)
    total += strength
  }
  return values.map((value) => Math.min(1, Math.max(0, (value / total - 0.5) * 1.7 + 0.5)))
}

export function createNoise(): DataTexture {
  const clouds = layered(4, 6, 11)
  const grain = layered(64, 2, 23)
  const patches = layered(8, 4, 37)
  const drift = layered(6, 5, 53)
  const data = new Uint8Array(SIZE * SIZE * 4)
  for (let i = 0; i < SIZE * SIZE; i++) {
    data[i * 4] = clouds[i] * 255
    data[i * 4 + 1] = grain[i] * 255
    data[i * 4 + 2] = patches[i] * 255
    data[i * 4 + 3] = drift[i] * 255
  }
  const texture = new DataTexture(data, SIZE, SIZE, RGBAFormat)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.minFilter = LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 2
  texture.needsUpdate = true
  return texture
}
