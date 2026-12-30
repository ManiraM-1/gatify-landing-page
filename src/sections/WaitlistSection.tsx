import { WAITLIST_OPEN } from '../contact'
import { ROLES } from './roles'
import { useWaitlist } from './useWaitlist'
import { WaitlistNote } from './WaitlistNote'
import { WAITLIST_LEAD } from './waitlistWords'
import './closing.css'

export function WaitlistSection() {
  const { opened, submit } = useWaitlist()

  return (
    <section className="waitlist" id="waitlist">
      <img className="waitlist-view" src="/scene/night-wide.webp" alt="" loading="lazy" />
      <div className="page waitlist-grid">
        <div>
          <h2>Bring Gatify to your gate.</h2>
          <p>{WAITLIST_LEAD}</p>
        </div>
        {WAITLIST_OPEN && (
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
              <WaitlistNote opened={opened} />
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
