import { WAITLIST_OPEN } from '../contact'
import { ROLES } from '../sections/roles'
import { useWaitlist } from '../sections/useWaitlist'
import { WaitlistNote } from '../sections/WaitlistNote'
import { WAITLIST_LEAD } from '../sections/waitlistWords'

export function WaitlistForm() {
  const { opened, submit } = useWaitlist()

  return (
    <section className="m-join" id="waitlist">
      <h2>Bring Gatify to your gate.</h2>
      <p className="m-lead">{WAITLIST_LEAD}</p>
      {WAITLIST_OPEN && (
        <form onSubmit={submit}>
          <label htmlFor="join-name">Your name</label>
          <input id="join-name" name="name" autoComplete="name" required />
          <label htmlFor="join-email">Email</label>
          <input id="join-email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="join-role">You are a</label>
          <select id="join-role" name="role" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {ROLES.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
          <button type="submit" className="m-button">
            Write the email
          </button>
          <p className="m-form-note" role="status">
            <WaitlistNote opened={opened} />
          </p>
        </form>
      )}
    </section>
  )
}
