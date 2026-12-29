export type FilmKind = 'picture' | 'depth'

export interface FilmOrder {
  picture: string
  depth: string
  packed: boolean
  places: number[][]
}

export interface FilmPart {
  kind: FilmKind
  index: number
  width: number
  height: number
  packed: boolean
  light?: Uint8Array
  tint?: Uint8Array
  frame?: VideoFrame
}

export type ToWorker = { order: FilmOrder } | { taken: FilmKind }
export type FromWorker = { ready: true } | { part: FilmPart } | { failed: true }
