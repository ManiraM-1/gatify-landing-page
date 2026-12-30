import { Link } from 'react-router-dom'
import { CONTACT_EMAIL } from '../contact'
import { ContactLink } from './ContactLink'
import { Logo } from './Logo'
import './site.css'

export function SiteFooter({ note }: { note?: string }) {
  return (
    <footer className="site-footer">
      <div className="page footer-row">
        <p className="footer-mark">
          <Logo />
        </p>
        <nav aria-label="Footer">
          {CONTACT_EMAIL && <ContactLink />}
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </nav>
        <p>&copy; {new Date().getFullYear()} Gatify. All rights reserved.</p>
        {note && <p>{note}</p>}
      </div>
    </footer>
  )
}
