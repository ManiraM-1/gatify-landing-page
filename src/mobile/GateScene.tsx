import { Check } from 'lucide-react'
import { useState } from 'react'
import { Scene } from './Scene'
import { sceneSource } from './scenes'

type Answer = 'waiting' | 'let-in' | 'not-now'

export function GateScene() {
  const [answer, setAnswer] = useState<Answer>('waiting')
  const [closedShown, setClosedShown] = useState(false)
  const [openReady, setOpenReady] = useState(false)

  return (
    <Scene
      first
      id="gate"
      title="Someone’s at the gate."
      lead="See who it is. Open it from your phone."
      picture={
        <>
          <img
            {...sceneSource('gate')}
            alt="A van waits at the closed gate of a gated community at dusk"
            fetchPriority="high"
            ref={(image) => {
              if (image?.complete) setClosedShown(true)
            }}
            onLoad={() => setClosedShown(true)}
            onError={() => setClosedShown(true)}
          />
          {closedShown && (
            <img
              {...sceneSource('gate-open')}
              className="m-open"
              alt=""
              data-shown={answer === 'let-in' && openReady}
              onLoad={(event) => {
                event.currentTarget.decode().then(
                  () => setOpenReady(true),
                  () => setOpenReady(true),
                )
              }}
            />
          )}
        </>
      }
    >
      <div className="m-card m-card--blue" aria-live="polite">
        {answer === 'waiting' && (
          <>
            <div className="m-visitor">
              <span aria-hidden="true">RK</span>
              <div>
                <strong>Ravi Kumar</strong>
                <p>Plumber. Kitchen sink leak</p>
              </div>
            </div>
            <div className="m-answers">
              <button type="button" className="m-button m-button--white" onClick={() => setAnswer('let-in')}>
                <Check size={20} strokeWidth={3} aria-hidden="true" />
                Let in
              </button>
              <button type="button" className="m-button m-button--soft" onClick={() => setAnswer('not-now')}>
                Not now
              </button>
            </div>
          </>
        )}
        {answer !== 'waiting' && (
          <div className="m-result">
            <div>
              <strong>{answer === 'let-in' ? 'Ravi Kumar is coming in' : 'The gate stays shut'}</strong>
              <p>{answer === 'let-in' ? 'Added to the gate register at 6:42 PM.' : 'The guard will tell Ravi you said not now.'}</p>
            </div>
            <button type="button" className="m-text-button" onClick={() => setAnswer('waiting')}>
              Start again
            </button>
          </div>
        )}
      </div>
    </Scene>
  )
}
