export interface WaitlistDetails {
  name: string
  email: string
  role: string
}

const WAITLIST_ADDRESS = 'hello@gatify.in'

export function waitlistMailLink({ name, email, role }: WaitlistDetails): string {
  const subject = encodeURIComponent('Gatify waitlist signup')
  const body = encodeURIComponent([`Name: ${name}`, `Email: ${email}`, `Interest: ${role}`].join('\n'))
  return `mailto:${WAITLIST_ADDRESS}?subject=${subject}&body=${body}`
}
