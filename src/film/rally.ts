import { COURT_AT, LAST, planted, poseAt } from './camera'
import { Reel } from './reel'

const FPS = 30
const AREA = { left: 832, top: 384, width: 512, height: 480 }
const SHAPE = { columns: 16, width: 64, height: 60, gap: 1 }
const WIDTH = 1920
const HEIGHT = 1080
const WAIST = 0.9
const NEAR = 6
const FAR = 30

const REST = poseAt(COURT_AT)
const CORNERS: [number, number][] = [
  [AREA.left / WIDTH, AREA.top / HEIGHT],
  [(AREA.left + AREA.width) / WIDTH, AREA.top / HEIGHT],
  [(AREA.left + AREA.width) / WIDTH, (AREA.top + AREA.height) / HEIGHT],
  [AREA.left / WIDTH, (AREA.top + AREA.height) / HEIGHT],
]

function warp([a, b, c, d]: [number, number][]): string {
  const x1 = b[0] - c[0]
  const x2 = d[0] - c[0]
  const x3 = a[0] - b[0] + c[0] - d[0]
  const y1 = b[1] - c[1]
  const y2 = d[1] - c[1]
  const y3 = a[1] - b[1] + c[1] - d[1]
  const whole = x1 * y2 - x2 * y1
  const g = (x3 * y2 - x2 * y3) / whole
  const h = (x1 * y3 - x3 * y1) / whole
  const { width, height } = AREA
  const cells = [
    (b[0] - a[0] + g * b[0]) / width, (b[1] - a[1] + g * b[1]) / width, 0, g / width,
    (d[0] - a[0] + h * d[0]) / height, (d[1] - a[1] + h * d[1]) / height, 0, h / height,
    0, 0, 1, 0,
    a[0], a[1], 0, 1,
  ]
  return `matrix3d(${cells.map((cell) => cell.toFixed(9)).join(',')})`
}

export class Rally {
  static readonly width = AREA.width
  static readonly height = AREA.height
  private readonly layer: CanvasRenderingContext2D
  private clock = 0
  private drawn = -1
  private placed = ''

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly reel: Reel,
    private readonly shape: ImageBitmap,
  ) {
    this.layer = canvas.getContext('2d')!
    reel.play(0)
  }

  static async load(canvas: HTMLCanvasElement, film: string, shape: Promise<ImageBitmap>): Promise<Rally> {
    const [reel, sheet] = await Promise.all([Reel.load(film, true), shape])
    return new Rally(canvas, reel, sheet)
  }

  private show(wanted: number) {
    const shot = this.reel.play(wanted)
    if (!shot || shot.index === this.drawn) return
    this.drawn = shot.index
    const place = shot.index % this.reel.length
    const { columns, width, height, gap } = SHAPE
    this.layer.globalCompositeOperation = 'copy'
    this.layer.drawImage(shot.picture, 0, 0)
    this.layer.globalCompositeOperation = 'destination-in'
    this.layer.drawImage(
      this.shape,
      (place % columns) * (width + gap * 2) + gap,
      Math.floor(place / columns) * (height + gap * 2) + gap,
      width,
      height,
      0,
      0,
      AREA.width,
      AREA.height,
    )
  }

  private place(position: number, across: number, down: number) {
    const name = `${position}|${across}|${down}`
    if (name === this.placed) return
    this.placed = name
    const scale = Math.max(across / WIDTH, down / HEIGHT)
    const pose = poseAt(Math.min(LAST, position))
    this.canvas.style.transform = warp(
      CORNERS.map((corner) => {
        const [u, v] = position === COURT_AT ? corner : planted(REST, pose, corner, WAIST)
        return [(u - 0.5) * WIDTH * scale + across / 2, (v - 0.5) * HEIGHT * scale + down / 2]
      }),
    )
  }

  tick(position: number, lit: number, delta: number, across: number, down: number) {
    const away = Math.abs(position - COURT_AT)
    const seen = lit * Math.min(1, Math.max(0, (FAR - away) / (FAR - NEAR)))
    if (seen > 0) {
      this.clock += delta
      this.show(Math.floor(this.clock * FPS))
      this.place(position, across, down)
    } else if (lit === 0 && this.clock > 0) {
      this.clock = 0
      this.drawn = -1
      this.layer.clearRect(0, 0, AREA.width, AREA.height)
      this.reel.play(0)
    }
    this.canvas.style.opacity = String(this.drawn < 0 ? 0 : seen)
  }

  close() {
    this.reel.close()
  }
}
