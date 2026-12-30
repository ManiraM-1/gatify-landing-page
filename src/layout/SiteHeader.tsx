import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { WAITLIST_LABEL } from '../contact'
import { Logo } from './Logo'
import './site.css'

const LINKS = [
  { to: '/#pass', label: 'At the gate' },
  { to: '/#committee', label: 'For committees' },
  { to: '/#faq', label: 'Questions' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const update = () => {
      const story = document.getElementById('demo')
      setSolid(!story || story.getBoundingClientRect().bottom < 72)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  return (
    <header className="site-header" data-solid={solid || open}>
      <div className="header-row">
        <Link className="wordmark" to="/" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-links"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
        <nav id="site-links" className="site-links" data-open={open} aria-label="Page sections">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link className="header-cta" to="/#waitlist" onClick={() => setOpen(false)}>
            {WAITLIST_LABEL}
          </Link>
        </nav>
      </div>
    </header>
  )
}
