const KEY_EVERY = 12
const KEEP = 30
export const CODEC = 'vp09.00.40.08'

async function readBytes(url: string): Promise<ArrayBuffer> {
  if (!url.startsWith('data:')) {
    const reply = await fetch(url)
    if (!reply.ok) throw new Error(`Could not load ${url}`)
    return reply.arrayBuffer()
  }
  const text = atob(url.slice(url.indexOf(',') + 1))
  return Uint8Array.from(text, (letter) => letter.charCodeAt(0)).buffer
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

export function canPlayClips(): Promise<boolean> {
  if (typeof VideoDecoder === 'undefined') return Promise.resolve(false)
  return VideoDecoder.isConfigSupported({ codec: CODEC }).then(
    (answer) => answer.supported === true,
    () => false,
  )
}

export interface Shot {
  picture: ImageBitmap
  index: number
}

export class Clip {
  readonly length: number
  private readonly pictures = new Map<number, ImageBitmap>()
  private readonly decoder: VideoDecoder
  private readonly used = new Map<number, number>()
  private busy = -1
  private left = 0
  private turn = 0
  private closed = false

  private constructor(private readonly frames: Uint8Array[]) {
    this.length = frames.length
    this.decoder = new VideoDecoder({
      output: (frame) => void this.store(frame),
      error: () => this.close(),
    })
    this.decoder.configure({ codec: CODEC, optimizeForLatency: true })
  }

  static async load(url: string): Promise<Clip> {
    return new Clip(await readFrames(url))
  }

  private async store(frame: VideoFrame) {
    const index = frame.timestamp
    const picture = await createImageBitmap(frame)
    frame.close()
    if (this.closed) return picture.close()
    this.pictures.get(index)?.close()
    this.pictures.set(index, picture)
    this.left -= 1
    if (this.left === 0) this.busy = -1
  }

  private has(group: number): boolean {
    const first = group * KEY_EVERY
    for (let i = first; i < Math.min(this.length, first + KEY_EVERY); i++) if (!this.pictures.has(i)) return false
    return true
  }

  private decode(group: number) {
    const first = group * KEY_EVERY
    const last = Math.min(this.length, first + KEY_EVERY)
    this.busy = group
    this.left = last - first
    for (let i = first; i < last; i++) {
      this.decoder.decode(new EncodedVideoChunk({ type: i === first ? 'key' : 'delta', timestamp: i, data: this.frames[i] }))
    }
    this.decoder.flush().catch(() => undefined)
  }

  private tidy(keep: number) {
    while (this.pictures.size > KEEP) {
      const oldest = [...this.used].filter(([group]) => group !== keep && group !== this.busy).sort((a, b) => a[1] - b[1])[0]
      if (!oldest) return
      this.used.delete(oldest[0])
      for (let i = oldest[0] * KEY_EVERY; i < (oldest[0] + 1) * KEY_EVERY; i++) {
        this.pictures.get(i)?.close()
        this.pictures.delete(i)
      }
    }
  }

  at(wanted: number, heading: number): Shot | null {
    if (this.closed) return null
    const index = Math.min(this.length - 1, Math.max(0, Math.round(wanted)))
    const group = Math.floor(index / KEY_EVERY)
    const next = group + (heading < 0 ? -1 : 1)
    this.used.set(group, ++this.turn)
    if (this.busy < 0) {
      if (!this.has(group)) this.decode(group)
      else if (next >= 0 && next * KEY_EVERY < this.length && !this.has(next)) {
        this.used.set(next, this.turn)
        this.decode(next)
      }
      this.tidy(group)
    }
    for (let away = 0; away < this.length; away++) {
      for (const near of [index - away, index + away]) {
        const picture = this.pictures.get(near)
        if (picture) return { picture, index: near }
      }
    }
    return null
  }

  close() {
    this.closed = true
    if (this.decoder.state !== 'closed') this.decoder.close()
    this.pictures.forEach((picture) => picture.close())
    this.pictures.clear()
  }
}
