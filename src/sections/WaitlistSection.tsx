import { useState, type FormEvent } from 'react'
import { waitlistMailLink } from './waitlistMail'
import './closing.css'

const ROLES = ['Resident', 'Committee member', 'Property manager', 'Developer', 'Investor', 'Just curious']

export function WaitlistSection() {
  const [opened, setOpened] = useState(false)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    window.location.href = waitlistMailLink({
      name: String(form.get('name')),
      email: String(form.get('email')),
      role: String(form.get('role')),
    })
    setOpened(true)
  }

  return (
    <section className="waitlist" id="waitlist">
      <img className="waitlist-view" src="/scene/night-wide.webp" alt="" loading="lazy" />
      <div className="page waitlist-grid">
        <div>
          <h2>Bring Gatify to your gate.</h2>
          <p>Join the waitlist and we’ll write when it’s ready for societies like yours.</p>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="waitlist-name">Your name</label>
          <input id="waitlist-name" name="name" autoComplete="name" required />
          <label htmlFor="waitlist-email">Email</label>
          <input id="waitlist-email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="waitlist-role">You are a</label>
          <select id="waitlist-role" name="role" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {ROLES.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
          <button type="submit" className="button">
            Write the email
          </button>
          <p className="form-note" aria-live="polite">
            {opened ? (
              <>
                Your email app should be open with the message filled in. You’re on the list once you press Send there. Nothing opened?
                Write to <a href="mailto:hello@gatify.in">hello@gatify.in</a>.
              </>
            ) : (
              'This opens your email app with the message ready. You’re on the list once you send it.'
            )}
          </p>
        </form>
      </div>
    </section>
  )
}
