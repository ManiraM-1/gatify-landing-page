export type ScreenName = 'home' | 'book' | 'help' | 'notices'

export interface Shot {
  target: [number, number, number]
  turn: number
  tilt: number
  distance: number
  keep: [number, number, number]
  shift?: number
}

export interface Chapter {
  id: string
  screen: ScreenName
  title: string
  body: string
  short?: string
  labelAt: [number, number, number]
  wide: Shot
  tall: Shot
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'gate',
    screen: 'home',
    title: 'Someone’s at the gate.',
    short: 'See who it is. Open it from your phone.',
    body: 'Gatify shows you who it is before they reach your door. Tap Let in on the phone and the gate opens. One app for the residents, guards and committee of a gated community.',
    labelAt: [-5.6, 7.2, 44],
    wide: { target: [-2, 16, 8], turn: -24, tilt: 18, distance: 348, keep: [52, 58, 45], shift: 0.078 },
    tall: { target: [0, 9, 22], turn: -20, tilt: 24, distance: 225, keep: [50, 70, 60] },
  },
  {
    id: 'court',
    screen: 'book',
    title: 'Book the court before you walk down.',
    body: 'See which slots are free for the badminton court, the pool or the clubhouse hall, and take one. Pick a time and watch court 2 light up.',
    labelAt: [-27.7, 9.5, 26],
    wide: { target: [-27, 1, 23], turn: -30, tilt: 32, distance: 136, keep: [15, 17, 42], shift: 0.06 },
    tall: { target: [-28, 1, 24], turn: -30, tilt: 34, distance: 135, keep: [15, 17, 42] },
  },
  {
    id: 'repair',
    screen: 'help',
    title: 'That dead street light gets fixed.',
    body: 'Report it once. The complaint lands with the society office, and you can see where it stands until it’s closed, without calling anyone twice.',
    labelAt: [6.7, 7.4, 14],
    wide: { target: [5, 3, 10], turn: 30, tilt: 25, distance: 112, keep: [15, 16, 38], shift: 0.07 },
    tall: { target: [7, 3, 13], turn: 26, tilt: 24, distance: 120, keep: [15, 16, 38] },
  },
  {
    id: 'notice',
    screen: 'notices',
    title: 'No water tomorrow. Tower B already knows.',
    body: 'Notices from the committee stay in one place, in order. They don’t disappear under forty good-morning messages.',
    labelAt: [3, 53, -23],
    wide: { target: [2, 27, -14], turn: -14, tilt: 11, distance: 268, keep: [32, 32, 45], shift: 0.115 },
    tall: { target: [3, 31, -14], turn: -14, tilt: 13, distance: 275, keep: [32, 32, 45] },
  },
]
