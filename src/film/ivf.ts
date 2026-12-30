export const CODEC = 'vp09.00.40.08'

const HEADER = 32
const LABEL = 12

function fromText(url: string): Uint8Array {
  const text = atob(url.slice(url.indexOf(',') + 1))
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
  return bytes
}

async function* pieces(url: string): AsyncGenerator<Uint8Array> {
  if (url.startsWith('data:')) return yield fromText(url)
  const reply = await fetch(url, { priority: 'low' })
  if (!reply.ok || !reply.body) throw new Error(`Could not load ${url}`)
  const reader = reply.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return
    yield value
  }
}

export async function streamFrames(url: string, take: (frame: Uint8Array) => void): Promise<void> {
  let kept = new Uint8Array(0)
  let started = false
  for await (const piece of pieces(url)) {
    const bytes = new Uint8Array(kept.length + piece.length)
    bytes.set(kept)
    bytes.set(piece, kept.length)
    const view = new DataView(bytes.buffer)
    let at = 0
    if (!started && bytes.length >= HEADER) {
      started = true
      at = HEADER
    }
    while (started && at + LABEL <= bytes.length) {
      const end = at + LABEL + view.getUint32(at, true)
      if (end > bytes.length) break
      take(bytes.slice(at + LABEL, end))
      at = end
    }
    kept = bytes.slice(at)
  }
}

export async function readFrames(url: string): Promise<Uint8Array[]> {
  const frames: Uint8Array[] = []
  await streamFrames(url, (frame) => frames.push(frame))
  return frames
}

export function canDecode(): Promise<boolean> {
  if (typeof VideoDecoder === 'undefined') return Promise.resolve(false)
  return VideoDecoder.isConfigSupported({ codec: CODEC }).then(
    (answer) => answer.supported === true,
    () => false,
  )
}
