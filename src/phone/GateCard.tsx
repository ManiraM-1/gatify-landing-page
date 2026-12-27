import { Check } from 'lucide-react'
import { useDemo } from '../demo/DemoContext'
import { VISITORS } from '../demo/visitors'

export function GateCard() {
  const { state, dispatch } = useDemo()
  const visitor = VISITORS[state.visitor]
  const inside = state.register[0]?.status === 'Inside'

  return (
    <section className="gate-card" data-phase={state.gate} aria-live="polite">
      {state.gate === 'arriving' && (
        <>
          <p className="gate-when">Gate 1</p>
          <strong>Someone is pulling up</strong>
          <p>The guard is asking who they’ve come to see.</p>
        </>
      )}
      {state.gate === 'waiting' && (
        <>
          <p className="gate-when">At Gate 1 now</p>
          <div className="gate-person">
            <span aria-hidden="true">{visitor.initials}</span>
            <div>
              <strong>{visitor.name}</strong>
              <p>
                {visitor.kind}. {visitor.reason}
              </p>
            </div>
          </div>
          <div className="gate-actions">
            <button type="button" className="gate-yes" onClick={() => dispatch({ type: 'letIn' })}>
              <Check size={19} strokeWidth={2.6} aria-hidden="true" />
              Let in
            </button>
            <button type="button" className="gate-no" onClick={() => dispatch({ type: 'turnAway' })}>
              Not now
            </button>
          </div>
        </>
      )}
      {state.gate === 'entering' && (
        <>
          <p className="gate-when">Gate open</p>
          <strong>{visitor.name} is coming in</strong>
          <p>Heading to Tower B. Added to the gate register at 6:42 PM.</p>
        </>
      )}
      {state.gate === 'leaving' && (
        <>
          <p className="gate-when">Not let in</p>
          <strong>The guard has your answer</strong>
          <p>{visitor.name} is leaving. The register shows you said no.</p>
        </>
      )}
      {state.gate === 'done' && (
        <>
          <p className="gate-when">Gate 1</p>
          <strong>{inside ? `${visitor.name} reached Tower B` : 'Nobody is waiting'}</strong>
          <button type="button" className="gate-next" onClick={() => dispatch({ type: 'nextVisitor' })}>
            Send the next visitor
          </button>
        </>
      )}
    </section>
  )
}
