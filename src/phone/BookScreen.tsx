import { useDemo } from '../demo/DemoContext'

const SLOTS = [
  { start: '7:00', end: '8:00', free: false },
  { start: '8:00', end: '9:00', free: true },
  { start: '9:00', end: '10:00', free: true },
  { start: '10:00', end: '11:00', free: true },
]

export function BookScreen() {
  const { state, dispatch } = useDemo()
  const booked = SLOTS.find((slot) => slot.start === state.courtSlot)
  return (
    <>
      <header className="app-head">
        <p>This evening</p>
        <strong>Badminton courts</strong>
      </header>
      <section className="app-panel">
        <div className="panel-title">
          <strong>Court 2</strong>
          <span>{booked ? 'Booked for you' : 'Pick a time'}</span>
        </div>
        <div className="slots">
          {SLOTS.map((slot) => (
            <button
              key={slot.start}
              type="button"
              disabled={!slot.free}
              aria-pressed={state.courtSlot === slot.start}
              onClick={() => dispatch({ type: 'bookCourt', slot: slot.start })}
            >
              {slot.start} PM
              <span>{!slot.free ? 'Taken' : state.courtSlot === slot.start ? 'Yours' : 'Free'}</span>
            </button>
          ))}
        </div>
        <p className="panel-note" aria-live="polite">
          {booked ? (
            <>
              It’s {booked.start} PM in the demo now, and your lights are on.{' '}
              <button type="button" className="text-button" onClick={() => dispatch({ type: 'cancelCourt' })}>
                Cancel booking
              </button>
            </>
          ) : (
            'One hour per flat, per evening.'
          )}
        </p>
      </section>
      <section className="app-panel app-panel--quiet">
        <div className="panel-title">
          <strong>Court 1</strong>
          <span>Being repainted</span>
        </div>
      </section>
      <section className="app-panel app-panel--quiet">
        <div className="panel-title">
          <strong>Pool</strong>
          <span>Open till 9 PM</span>
        </div>
      </section>
      <section className="app-panel app-panel--quiet">
        <div className="panel-title">
          <strong>Clubhouse hall</strong>
          <span>Free on Saturday</span>
        </div>
      </section>
    </>
  )
}
