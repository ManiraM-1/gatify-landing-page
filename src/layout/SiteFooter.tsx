import { Link } from 'react-router-dom'
import { useSmallScreen } from '../story/usePreference'
import './site.css'

export function SiteFooter({ note }: { note?: string }) {
  const small = useSmallScreen()
  return (
    <footer className="site-footer">
      <div className="page footer-row">
        <p className="footer-mark">Gatify</p>
        <nav aria-label="Footer">
          {!small && <a href="mailto:hello@gatify.in">hello@gatify.in</a>}
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </nav>
        <p>&copy; {new Date().getFullYear()} Gatify. All rights reserved.</p>
        {note && <p>{note}</p>}
      </div>
    </footer>
  )
}
