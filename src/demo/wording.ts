import type { DemoState, LightPhase } from './state'
import { VISITORS } from './visitors'

export const LIGHT_STATUS: Record<LightPhase, string> = {
  broken: 'Not working',
  sent: 'Reported to the office',
  assigned: 'Electrician on the way',
  fixed: 'Working again',
}

export function sceneLabel(chapter: number, state: DemoState): string {
  const visitor = VISITORS[state.visitor]
  if (chapter === 0) {
    if (state.gate === 'arriving') return 'Gate 1'
    if (state.gate === 'waiting') return `${visitor.name}, waiting`
    if (state.gate === 'entering') return 'Gate open'
    if (state.gate === 'leaving') return 'Not let in'
    return 'Gate 1, nobody waiting'
  }
  if (chapter === 1) return state.courtSlot ? `Court 2, yours at ${state.courtSlot} PM` : 'Court 2, free'
  if (chapter === 2) return `Street light 14: ${LIGHT_STATUS[state.light].toLowerCase()}`
  return 'Tower B, no water 10 AM to 2 PM'
}
