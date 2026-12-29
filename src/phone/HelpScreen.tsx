import { Check } from 'lucide-react'
import { useDemo } from '../demo/DemoContext'
import type { LightPhase } from '../demo/state'

const STEPS: { phase: LightPhase; title: string; detail: string }[] = [
  { phase: 'sent', title: 'Reported', detail: 'With the society office' },
  { phase: 'assigned', title: 'Electrician assigned', detail: 'Imran from maintenance' },
  { phase: 'fixed', title: 'Fixed', detail: 'New bulb and driver fitted' },
]

const ORDER: LightPhase[] = ['broken', 'sent', 'assigned', 'fixed']

export function HelpScreen() {
  const { state, dispatch } = useDemo()
  const reached = ORDER.indexOf(state.light)
  return (
    <>
      <header className="app-head">
        <p>Repairs</p>
        <strong>{state.light === 'fixed' ? 'Street light 14 is fixed' : 'Street light 14 is out'}</strong>
      </header>
      <section className="app-panel" aria-live="polite">
        {state.light === 'broken' ? (
          <>
            <dl className="facts">
              <div>
                <dt>Where</dt>
                <dd>Main drive, near the villas</dd>
              </div>
              <div>
                <dt>Problem</dt>
                <dd>Dark since last night</dd>
              </div>
              <div>
                <dt>From</dt>
                <dd>B-1204</dd>
              </div>
            </dl>
            <button type="button" className="app-button" onClick={() => dispatch({ type: 'light', phase: 'sent' })}>
              Report this light
            </button>
          </>
        ) : (
          <>
            <ol className="steps">
              {STEPS.map((step, index) => (
                <li key={step.phase} data-done={reached > index}>
                  <span aria-hidden="true">{reached > index && <Check size={14} strokeWidth={3} />}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="panel-note">
              {state.light === 'fixed' ? (
                <button type="button" className="text-button" onClick={() => dispatch({ type: 'light', phase: 'broken' })}>
                  Break it again
                </button>
              ) : (
                'Sped up for this demo.'
              )}
            </p>
          </>
        )}
      </section>
      <section className="app-panel app-panel--quiet">
        <div className="panel-title panel-title--stack">
          <strong>Exhaust fan, B-1204</strong>
          <span>Visit tomorrow, 11 AM</span>
        </div>
      </section>
      <section className="app-panel app-panel--quiet">
        <div className="panel-title panel-title--stack">
          <strong>Lift 2 noise, Tower B</strong>
          <span>Closed on 22 Dec</span>
        </div>
      </section>
    </>
  )
}
