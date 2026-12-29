export function packBlocks(source: Uint8Array, offset: number, stride: number, width: number, height: number, step = 1): Uint8Array {
  const across = width >> 2
  const down = (height + 3) >> 2
  const packed = new Uint8Array(across * down * 8)
  const block = new Uint8Array(16)
  let to = 0
  for (let by = 0; by < down; by++) {
    for (let bx = 0; bx < across; bx++) {
      let low = 255
      let high = 0
      let i = 0
      for (let y = 0; y < 4; y++) {
        let at = offset + Math.min(by * 4 + y, height - 1) * stride + bx * 4 * step
        for (let x = 0; x < 4; x++, at += step) {
          const value = source[at]
          block[i++] = value
          if (value < low) low = value
          if (value > high) high = value
        }
      }
      packed[to] = high
      packed[to + 1] = low
      if (high > low) {
        const scale = 7 / (high - low)
        let first = 0
        let second = 0
        for (let k = 0; k < 8; k++) {
          const a = ((block[k] - low) * scale + 0.5) | 0
          const b = ((block[k + 8] - low) * scale + 0.5) | 0
          first |= (a === 7 ? 0 : a === 0 ? 1 : 8 - a) << (k * 3)
          second |= (b === 7 ? 0 : b === 0 ? 1 : 8 - b) << (k * 3)
        }
        packed[to + 2] = first & 255
        packed[to + 3] = (first >> 8) & 255
        packed[to + 4] = first >> 16
        packed[to + 5] = second & 255
        packed[to + 6] = (second >> 8) & 255
        packed[to + 7] = second >> 16
      }
      to += 8
    }
  }
  return packed
}

export function weave(first: Uint8Array, second: Uint8Array): Uint8Array {
  const woven = new Uint8Array(first.length * 2)
  const a = new Uint32Array(first.buffer)
  const b = new Uint32Array(second.buffer)
  const out = new Uint32Array(woven.buffer)
  for (let i = 0; i < a.length; i += 2) {
    out[i * 2] = a[i]
    out[i * 2 + 1] = a[i + 1]
    out[i * 2 + 2] = b[i]
    out[i * 2 + 3] = b[i + 1]
  }
  return woven
}
