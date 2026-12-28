import { useState, type FormEvent } from 'react'
import { ROLES } from '../sections/roles'

export function WaitlistForm() {
  const [tried, setTried] = useState(false)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTried(true)
  }

  return (
    <section className="m-join" id="waitlist">
      <h2>Bring Gatify to your gate.</h2>
      <p className="m-lead">Join the waitlist and we’ll write when it’s ready for societies like yours.</p>
      <form onSubmit={submit}>
        <label htmlFor="join-name">Your name</label>
        <input id="join-name" autoComplete="name" required />
        <label htmlFor="join-email">Email</label>
        <input id="join-email" type="email" autoComplete="email" required />
        <label htmlFor="join-role">You are a</label>
        <select id="join-role" defaultValue="" required>
          <option value="" disabled>
            Choose one
          </option>
          {ROLES.map((role) => (
            <option key={role}>{role}</option>
          ))}
        </select>
        <button type="submit" className="m-button">
          Join the waitlist
        </button>
        <p className="m-form-note" data-tried={tried} role="status">
          {tried
            ? 'You’re not on the list yet. The waitlist hasn’t opened, so nothing was sent or saved.'
            : 'The waitlist hasn’t opened yet. Nothing you type here is sent or saved.'}
        </p>
      </form>
    </section>
  )
}
