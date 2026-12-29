import { CODEC, readFrames } from './ivf'

export interface Shot {
  picture: ImageBitmap
  index: number
}

const AHEAD = 10
const BEHIND = 2

export class Reel {
  readonly length: number
  private readonly pictures = new Map<number, ImageBitmap>()
  private readonly decoder: VideoDecoder
  private next = 0
  private round = 0
  private at = 0
  private closed = false

  private constructor(private readonly frames: Uint8Array[]) {
    this.length = frames.length
    this.decoder = new VideoDecoder({
      output: (frame) => void this.store(frame, this.round),
      error: () => this.close(),
    })
    this.decoder.configure({ codec: CODEC, optimizeForLatency: true })
  }

  static async load(url: string): Promise<Reel> {
    return new Reel(await readFrames(url))
  }

  private async store(frame: VideoFrame, round: number) {
    const index = frame.timestamp
    const picture = await createImageBitmap(frame)
    frame.close()
    if (this.closed || round !== this.round || index < this.at - BEHIND) return picture.close()
    this.pictures.set(index, picture)
  }

  private clear() {
    this.pictures.forEach((picture) => picture.close())
    this.pictures.clear()
  }

  private rewind() {
    this.round += 1
    this.next = 0
    this.clear()
    this.decoder.reset()
    this.decoder.configure({ codec: CODEC, optimizeForLatency: true })
  }

  play(wanted: number): Shot | null {
    if (this.closed) return null
    if (wanted < this.at) this.rewind()
    this.at = wanted
    const until = Math.min(this.length, wanted + AHEAD)
    while (this.next < until) {
      this.decoder.decode(new EncodedVideoChunk({ type: this.next === 0 ? 'key' : 'delta', timestamp: this.next, data: this.frames[this.next] }))
      this.next += 1
      if (this.next === this.length) this.decoder.flush().catch(() => undefined)
    }
    let best = -1
    for (const index of this.pictures.keys()) if (index <= wanted && index > best) best = index
    for (const [index, picture] of this.pictures) {
      if (index >= best - BEHIND) continue
      picture.close()
      this.pictures.delete(index)
    }
    const picture = this.pictures.get(best)
    return picture ? { picture, index: best } : null
  }

  close() {
    this.closed = true
    if (this.decoder.state !== 'closed') this.decoder.close()
    this.clear()
  }
}
