import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from './Logo'
import { SiteFooter } from './SiteFooter'
import { usePageTitle } from './usePageTitle'
import './legal.css'
import './site.css'

interface Props {
  title: string
  lastUpdated: string
  children: ReactNode
}

export function LegalLayout({ title, lastUpdated, children }: Props) {
  usePageTitle(`${title} | Gatify`)
  return (
    <>
      <header className="legal-header">
        <Link className="wordmark" to="/">
          <Logo />
        </Link>
        <Link to="/">Back to home</Link>
      </header>
      <main className="legal">
        <h1>{title}</h1>
        <p className="legal-date">Last updated: {lastUpdated}</p>
        {children}
      </main>
      <SiteFooter />
    </>
  )
}
