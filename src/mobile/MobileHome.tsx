import { Plus } from 'lucide-react'
import { SiteFooter } from '../layout/SiteFooter'
import { SiteHeader } from '../layout/SiteHeader'
import { QUESTIONS } from '../sections/questions'
import { CourtScene } from './CourtScene'
import { FounderVideo } from './FounderVideo'
import { GateScene } from './GateScene'
import { GuestPass } from './GuestPass'
import { NoticeScene } from './NoticeScene'
import { WaitlistForm } from './WaitlistForm'
import './mobile.css'

export function MobileHome() {
  return (
    <div className="m-home">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <div id="demo">
          <GateScene />
          <CourtScene />
          <NoticeScene />
        </div>
        <GuestPass />
        <p className="m-committee" id="committee">
          For the committee, every visitor, booking and complaint is written down as it happens.
        </p>
        <FounderVideo />
        <section className="m-section m-section--mist" id="faq">
          <h2>Questions people ask.</h2>
          <div className="m-questions">
            {QUESTIONS.map(({ question, answer }, index) => (
              <details key={question} name="faq" open={index === 0}>
                <summary>
                  {question}
                  <Plus size={24} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <WaitlistForm />
      </main>
      <SiteFooter note="Gatify is still in testing. The screens and people on this page are a demo." />
    </div>
  )
}
