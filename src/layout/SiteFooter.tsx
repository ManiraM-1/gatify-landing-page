import { Link } from 'react-router-dom'
import './site.css'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page footer-row">
        <p className="footer-mark">Gatify</p>
        <nav aria-label="Footer">
          <a href="mailto:hello@gatify.in">hello@gatify.in</a>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </nav>
        <p>&copy; {new Date().getFullYear()} Gatify. All rights reserved.</p>
      </div>
    </footer>
  )
}
