import { packBlocks, reach, weave } from './blocks'
import { CODEC, streamFrames } from './ivf'
import type { FilmKind, FilmOrder, FilmPart, FromWorker, ToWorker } from './messages'

const AHEAD = 6
const HEADSTART = 24

const post = (message: FromWorker, moved: Transferable[] = []) => (self as unknown as Worker).postMessage(message, moved)
const taken = new Map<string, () => void>()

function rows(bytes: Uint8Array, offset: number, stride: number, width: number, height: number): Uint8Array {
  const flat = new Uint8Array(width * height)
  for (let y = 0, to = 0; y < height; y++) {
    flat.set(bytes.subarray(offset + y * stride, offset + y * stride + width), to)
    to += width
  }
  return flat
}

function pairs(bytes: Uint8Array, blue: number, red: number, stride: number, width: number, height: number, step: number): Uint8Array {
  const flat = new Uint8Array(width * height * 2)
  for (let y = 0, to = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      flat[to++] = bytes[blue + y * stride + x * step]
      flat[to++] = bytes[red + y * stride + x * step]
    }
  }
  return flat
}

async function open(film: number, kind: FilmKind, frame: VideoFrame, packed: boolean, places: number[][]): Promise<FilmPart> {
  const [x, y, width, height] = kind === 'picture' ? places[frame.timestamp] : [0, 0, frame.visibleRect!.width, frame.visibleRect!.height]
  const known = { film, kind, index: frame.timestamp, width, height }
  const readable = (frame.format === 'I420' || frame.format === 'NV12') && frame.colorSpace.fullRange !== true
  if (!readable) {
    const cut = new VideoFrame(frame, { visibleRect: { x, y, width, height }, displayWidth: width, displayHeight: height })
    frame.close()
    return { ...known, packed: false, frame: cut }
  }
  const bytes = new Uint8Array(frame.allocationSize())
  const layout = await frame.copyTo(bytes)
  const paired = frame.format === 'NV12'
  frame.close()
  const stride = layout[0].stride
  const offset = layout[0].offset + y * stride + x
  if (kind === 'depth') {
    const light = rows(bytes, offset, stride, width, height)
    return { ...known, packed: false, light, tint: reach(light, width, height) }
  }
  const step = paired ? 2 : 1
  const across = layout[1].stride
  const aside = (y / 2) * across + (x / 2) * step
  const blue = layout[1].offset + aside
  const red = paired ? blue + 1 : layout[2].offset + aside
  const half: [number, number] = [width / 2, height / 2]
  if (!packed) return { ...known, packed, light: rows(bytes, offset, stride, width, height), tint: pairs(bytes, blue, red, across, ...half, step) }
  return {
    ...known,
    packed,
    light: packBlocks(bytes, offset, stride, width, height),
    tint: weave(packBlocks(bytes, blue, across, ...half, step), packBlocks(bytes, red, across, ...half, step)),
  }
}

function run({ film, packed }: FilmOrder, kind: FilmKind, url: string, places: number[][]): Promise<void> {
  return new Promise((done, fail) => {
    const frames: Uint8Array[] = []
    let sent = 0
    let opened = 0
    let given = 0
    let ended = false
    let order = Promise.resolve()
    const limit = kind === 'depth' ? HEADSTART : AHEAD
    const decoder = new VideoDecoder({
      output: (frame) => {
        order = order
          .then(() => open(film, kind, frame, packed && kind === 'picture', places))
          .then((part) => {
            opened += 1
            const moved = [part.light?.buffer, part.tint?.buffer, part.frame].filter((item) => item !== undefined)
            post({ part }, moved as Transferable[])
            feed()
          })
          .catch(fail)
      },
      error: fail,
    })
    decoder.configure({ codec: CODEC, optimizeForLatency: true })
    const finish = () => {
      decoder
        .flush()
        .then(() => decoder.close())
        .then(() => order)
        .then(done, fail)
    }
    function feed() {
      if (decoder.state !== 'configured') return
      while (sent < frames.length && sent - opened < limit && sent - given < limit * 2) {
        decoder.decode(new EncodedVideoChunk({ type: sent === 0 ? 'key' : 'delta', timestamp: sent, data: frames[sent] }))
        sent += 1
        if (ended && sent === frames.length) finish()
      }
    }
    taken.set(`${film}|${kind}`, () => {
      given += 1
      feed()
    })
    streamFrames(url, (frame) => {
      frames.push(frame)
      feed()
    }).then(() => {
      ended = true
      if (sent === frames.length && decoder.state === 'configured') finish()
      feed()
    }, fail)
  })
}

self.onmessage = ({ data }: MessageEvent<ToWorker>) => {
  if ('taken' in data) return taken.get(`${data.film}|${data.taken}`)?.()
  const { order } = data
  Promise.all([run(order, 'depth', order.depth, []), run(order, 'picture', order.picture, order.places)]).then(
    () => post({ unpacked: order.film }),
    () => post({ failed: order.film }),
  )
}

post({ ready: true })
