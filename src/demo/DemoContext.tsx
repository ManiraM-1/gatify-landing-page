import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { INITIAL_STATE, demoReducer, type DemoAction, type DemoState } from './state'

interface DemoValue {
  state: DemoState
  dispatch: Dispatch<DemoAction>
}

const DemoContext = createContext<DemoValue | null>(null)

export const GATE_SECONDS = { arriving: 3.2, entering: 9, leaving: 5 }

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, INITIAL_STATE)
  const { gate, light } = state

  useEffect(() => {
    if (gate === 'waiting' || gate === 'done') return
    const next = gate === 'arriving' ? 'waiting' : 'done'
    const timer = setTimeout(() => dispatch({ type: 'gate', phase: next }), GATE_SECONDS[gate] * 1000)
    return () => clearTimeout(timer)
  }, [gate])

  useEffect(() => {
    if (light !== 'sent' && light !== 'assigned') return
    const next = light === 'sent' ? 'assigned' : 'fixed'
    const timer = setTimeout(() => dispatch({ type: 'light', phase: next }), 1900)
    return () => clearTimeout(timer)
  }, [light])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo(): DemoValue {
  const value = useContext(DemoContext)
  if (!value) throw new Error('useDemo must be used inside DemoProvider')
  return value
}
