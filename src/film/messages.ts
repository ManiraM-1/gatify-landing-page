export type FilmKind = 'picture' | 'depth'

export interface FilmOrder {
  film: number
  picture: string
  depth: string
  packed: boolean
  places: number[][]
}

export interface FilmPart {
  film: number
  kind: FilmKind
  index: number
  width: number
  height: number
  packed: boolean
  light?: Uint8Array
  tint?: Uint8Array
  frame?: VideoFrame
}

export type ToWorker = { order: FilmOrder } | { taken: FilmKind; film: number }
export type FromWorker = { ready: true } | { part: FilmPart } | { unpacked: number } | { failed: number }
