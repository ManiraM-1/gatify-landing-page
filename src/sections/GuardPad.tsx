import { Delete } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDemo } from '../demo/DemoContext'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export function GuardPad() {
  const { state, dispatch } = useDemo()
  const [typed, setTyped] = useState('')
  const waitingForPass = state.pass === 'none'
  const complete = typed.length === 4
  const matches = complete && typed === state.passCode
  const inside = state.pass === 'inside'

  useEffect(() => {
    if (state.pass === 'none') setTyped('')
  }, [state.pass])

  const press = (digit: string) => setTyped((now) => (now.length === 4 ? digit : now + digit))

  let message = 'Ask the visitor for their code'
  if (waitingForPass) message = complete ? 'No pass has this code. Make one on the phone first.' : 'Type the visitor’s code'
  else if (inside) message = `${state.guest} went in at 6:58 PM`
  else if (matches) message = `${state.guest}, for B-1204`
  else if (complete) message = 'No pass has this code. Check it and try again.'

  return (
    <div className="tablet" role="group" aria-label="Guard screen, working demo">
      <div className="tablet-glass">
        <header>
          <strong>Gate 1</strong>
          <span>Suresh, on duty till 10 PM</span>
        </header>
        <div className="code-boxes" data-state={inside || matches ? 'match' : complete ? 'wrong' : 'typing'}>
          {[0, 1, 2, 3].map((index) => (
            <span key={index} data-next={typed.length === index}>
              {typed[index] ?? ''}
            </span>
          ))}
        </div>
        <p className="guard-message" aria-live="polite" data-tone={inside || matches ? 'good' : complete ? 'bad' : 'plain'}>
          {message}
        </p>
        {matches && !inside ? (
          <button type="button" className="guard-open" onClick={() => dispatch({ type: 'admitPass' })}>
            Open the gate
          </button>
        ) : (
          <div className="keypad">
            {KEYS.map((key) => (
              <button key={key} type="button" disabled={inside} onClick={() => press(key)}>
                {key}
              </button>
            ))}
            <span />
            <button type="button" disabled={inside} onClick={() => press('0')}>
              0
            </button>
            <button type="button" aria-label="Delete last digit" disabled={inside} onClick={() => setTyped((now) => now.slice(0, -1))}>
              <Delete size={26} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
