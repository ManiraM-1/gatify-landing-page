import { ContactLink } from '../layout/ContactLink'

export function WaitlistNote({ opened }: { opened: boolean }) {
  if (!opened) return 'This opens your email app with the message ready. You’re on the list once you send it.'
  return (
    <>
      Your email app should be open with the message filled in. You’re on the list once you press Send there. Nothing opened? Write to{' '}
      <ContactLink />.
    </>
  )
}
