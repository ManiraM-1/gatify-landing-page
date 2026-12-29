import { VISITORS } from './visitors'

export type GatePhase = 'arriving' | 'waiting' | 'entering' | 'leaving' | 'done'
export type LightPhase = 'broken' | 'sent' | 'assigned' | 'fixed'
export type PassPhase = 'none' | 'created' | 'inside'

export interface GateEntry {
  name: string
  kind: string
  flat: string
  time: string
  status: 'Inside' | 'Left' | 'Turned away'
  how: string
}

export interface DemoState {
  visitor: number
  gate: GatePhase
  courtSlot: string | null
  light: LightPhase
  noticeRead: boolean
  guest: string
  passCode: string
  pass: PassPhase
  register: GateEntry[]
}

export type DemoAction =
  | { type: 'gate'; phase: GatePhase }
  | { type: 'letIn' }
  | { type: 'turnAway' }
  | { type: 'nextVisitor' }
  | { type: 'startAgain' }
  | { type: 'bookCourt'; slot: string }
  | { type: 'cancelCourt' }
  | { type: 'light'; phase: LightPhase }
  | { type: 'readNotice' }
  | { type: 'unreadNotice' }
  | { type: 'chooseGuest'; guest: string }
  | { type: 'createPass'; code: string }
  | { type: 'admitPass' }
  | { type: 'resetPass' }

export const INITIAL_STATE: DemoState = {
  visitor: 0,
  gate: 'arriving',
  courtSlot: null,
  light: 'broken',
  noticeRead: false,
  guest: 'Priya and family',
  passCode: '',
  pass: 'none',
  register: [
    { name: 'Meena Devi', kind: 'Cook', flat: 'B-1204', time: '6:02 PM', status: 'Inside', how: 'Daily pass' },
    { name: 'Parcel delivery', kind: 'Delivery', flat: 'A-0703', time: '5:48 PM', status: 'Left', how: 'Let in by resident' },
    { name: 'Farhan Shaikh', kind: 'Guest', flat: 'C-0502', time: '5:31 PM', status: 'Inside', how: 'Pass code' },
    { name: 'Dr. Nikhil Menon', kind: 'Guest', flat: 'Villa 2', time: '4:40 PM', status: 'Left', how: 'Pass code' },
    { name: 'Lift service team', kind: 'Maintenance', flat: 'Office', time: '3:15 PM', status: 'Left', how: 'Let in by office' },
    { name: 'Water tanker', kind: 'Service', flat: 'Office', time: '11:20 AM', status: 'Left', how: 'Let in by office' },
  ],
}

function gateEntry(state: DemoState, status: GateEntry['status']): GateEntry {
  const visitor = VISITORS[state.visitor]
  return {
    name: visitor.name,
    kind: visitor.kind,
    flat: 'B-1204',
    time: '6:42 PM',
    status,
    how: status === 'Inside' ? 'Let in by resident' : 'Declined by resident',
  }
}

export const EARLIER_ENTRIES = INITIAL_STATE.register.length

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'gate':
      return { ...state, gate: action.phase }
    case 'letIn':
      if (state.gate !== 'waiting') return state
      return { ...state, gate: 'entering', register: [gateEntry(state, 'Inside'), ...state.register] }
    case 'turnAway':
      if (state.gate !== 'waiting') return state
      return { ...state, gate: 'leaving', register: [gateEntry(state, 'Turned away'), ...state.register] }
    case 'nextVisitor':
      return { ...state, gate: 'arriving', visitor: (state.visitor + 1) % VISITORS.length }
    case 'startAgain':
      return { ...state, gate: 'waiting', visitor: 0 }
    case 'bookCourt':
      return { ...state, courtSlot: action.slot }
    case 'cancelCourt':
      return { ...state, courtSlot: null }
    case 'light':
      return { ...state, light: action.phase }
    case 'readNotice':
      return { ...state, noticeRead: true }
    case 'unreadNotice':
      return { ...state, noticeRead: false }
    case 'chooseGuest':
      return { ...state, guest: action.guest }
    case 'createPass':
      return { ...state, pass: 'created', passCode: action.code }
    case 'admitPass':
      return {
        ...state,
        pass: 'inside',
        register: [
          { name: state.guest, kind: 'Guest', flat: 'B-1204', time: '6:58 PM', status: 'Inside', how: 'Pass code' },
          ...state.register,
        ],
      }
    case 'resetPass':
      return { ...state, pass: 'none', passCode: '' }
  }
}
