import { Link } from 'react-router-dom'
import { usePageTitle } from '../layout/usePageTitle'
import '../layout/legal.css'

export function NotFoundPage() {
  usePageTitle('Page not found | Gatify')
  return (
    <main className="missing">
      <h1>There’s no page at this address.</h1>
      <p>The link may be old, or typed wrongly.</p>
      <Link className="button" to="/">
        Go to the Gatify home page
      </Link>
    </main>
  )
}
