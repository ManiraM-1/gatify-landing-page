import { useRef } from 'react'
import { useDemo } from '../demo/DemoContext'
import { PhoneFrame } from '../phone/PhoneFrame'
import { GuardPad } from './GuardPad'
import './pass.css'

const GUESTS = ['Priya and family', 'Tuition teacher', 'Decorators']

function newCode(): string {
  return String(1000 + Math.floor(Math.random() * 9000))
}

export function PassSection() {
  const { state, dispatch } = useDemo()
  const guard = useRef<HTMLDivElement>(null)

  return (
    <section className="pass" id="pass">
      <div className="page pass-grid">
        <div className="pass-copy">
          <h2>Expecting someone? Send them a code.</h2>
          <p className="lead">
            Make a pass for your guest and send them the four digits. The guard types them in, the entry goes into the register, and
            nobody has to ring your flat.
          </p>
          <p className="pass-try">Try both sides: make a pass on the phone, then be the guard.</p>
        </div>

        <div className="pass-phone">
          <PhoneFrame time="6:56">
            <div className="app">
              <div className="app-body">
                <header className="app-head">
                  <p>Visitors</p>
                  <strong>{state.pass === 'none' ? 'New guest pass' : 'Guest pass'}</strong>
                </header>
                {state.pass === 'none' ? (
                  <section className="app-panel">
                    <fieldset className="guests">
                      <legend>Who’s coming?</legend>
                      {GUESTS.map((guest) => (
                        <label key={guest}>
                          <input
                            type="radio"
                            name="guest"
                            checked={state.guest === guest}
                            onChange={() => dispatch({ type: 'chooseGuest', guest })}
                          />
                          {guest}
                        </label>
                      ))}
                    </fieldset>
                    <dl className="facts">
                      <div>
                        <dt>When</dt>
                        <dd>This evening, till 11 PM</dd>
                      </div>
                      <div>
                        <dt>Flat</dt>
                        <dd>B-1204</dd>
                      </div>
                    </dl>
                    <button type="button" className="app-button" onClick={() => dispatch({ type: 'createPass', code: newCode() })}>
                      Create pass
                    </button>
                  </section>
                ) : (
                  <section className="ticket" data-used={state.pass === 'inside'} aria-live="polite">
                    <p>{state.guest}</p>
                    <strong className="ticket-code" aria-label={`Code ${state.passCode.split('').join(' ')}`}>
                      {state.passCode}
                    </strong>
                    <p className="ticket-foot">
                      {state.pass === 'inside' ? 'Came in at 6:58 PM through Gate 1' : 'Works once, until 11 PM tonight'}
                    </p>
                  </section>
                )}
                {state.pass === 'created' && (
                  <button
                    type="button"
                    className="app-button pass-to-guard"
                    onClick={() => guard.current?.scrollIntoView({ block: 'center' })}
                  >
                    Now be the guard
                  </button>
                )}
                {state.pass === 'inside' && (
                  <button type="button" className="app-button" onClick={() => dispatch({ type: 'resetPass' })}>
                    Make another pass
                  </button>
                )}
                {state.pass !== 'none' && (
                  <section className="app-panel app-panel--quiet">
                    <div className="panel-title panel-title--stack">
                      <strong>Meena Devi, cook</strong>
                      <span>Standing pass, every day from 6 to 8 PM</span>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </PhoneFrame>
        </div>

        <div className="pass-guard" ref={guard}>
          <GuardPad />
        </div>
      </div>
    </section>
  )
}
