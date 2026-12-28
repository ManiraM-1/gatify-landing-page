import { useState } from 'react'

const GUESTS = ['Priya and family', 'Tuition teacher', 'Decorators']

export function GuestPass() {
  const [pass, setPass] = useState({ guest: 0, code: '4827' })

  const makeAnother = () =>
    setPass((now) => ({ guest: (now.guest + 1) % GUESTS.length, code: String(1000 + Math.floor(Math.random() * 9000)) }))

  return (
    <section className="m-section m-section--mist" id="pass">
      <h2>Expecting someone? Send them a code.</h2>
      <p className="m-lead">Your guest shows four digits at the gate. The guard checks them, and nobody has to ring your flat.</p>
      <div className="m-pass" aria-live="polite">
        <div>
          <span>Guest pass for</span>
          <strong>{GUESTS[pass.guest]}</strong>
          <p aria-label={`Code ${pass.code.split('').join(' ')}`}>{pass.code}</p>
        </div>
        <div className="m-pass-foot">
          <span>Tonight, till 11 PM</span>
          <span>Flat B-1204</span>
        </div>
      </div>
      <button type="button" className="m-button" onClick={makeAnother}>
        Make another pass
      </button>
    </section>
  )
}
