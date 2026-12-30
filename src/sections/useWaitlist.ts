import { useState, type FormEvent } from 'react'
import { CONTACT_EMAIL } from '../contact'

export function useWaitlist() {
  const [opened, setOpened] = useState(false)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const subject = encodeURIComponent('Gatify waitlist signup')
    const body = encodeURIComponent([`Name: ${form.get('name')}`, `Email: ${form.get('email')}`, `Interest: ${form.get('role')}`].join('\n'))
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
    setOpened(true)
  }

  return { opened, submit }
}
