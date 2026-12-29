export const CODEC = 'vp09.00.40.08'

async function readBytes(url: string): Promise<ArrayBuffer> {
  if (!url.startsWith('data:')) {
    const reply = await fetch(url)
    if (!reply.ok) throw new Error(`Could not load ${url}`)
    return reply.arrayBuffer()
  }
  const text = atob(url.slice(url.indexOf(',') + 1))
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
  return bytes.buffer
}

function splitFrames(buffer: ArrayBuffer): Uint8Array[] {
  const view = new DataView(buffer)
  const frames: Uint8Array[] = []
  let at = view.getUint16(6, true)
  while (at < buffer.byteLength) {
    const size = view.getUint32(at, true)
    frames.push(new Uint8Array(buffer, at + 12, size))
    at += 12 + size
  }
  return frames
}

export async function readFrames(url: string): Promise<Uint8Array[]> {
  return splitFrames(await readBytes(url))
}

export function canDecode(): Promise<boolean> {
  if (typeof VideoDecoder === 'undefined') return Promise.resolve(false)
  return VideoDecoder.isConfigSupported({ codec: CODEC }).then(
    (answer) => answer.supported === true,
    () => false,
  )
}
