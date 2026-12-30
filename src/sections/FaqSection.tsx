import { Plus } from 'lucide-react'
import { CONTACT_EMAIL } from '../contact'
import { ContactLink } from '../layout/ContactLink'
import { QUESTIONS } from './questions'
import './closing.css'

export function FaqSection() {
  return (
    <section className="faq" id="faq">
      <div className="page faq-grid">
        <div>
          <h2>Questions people ask.</h2>
          {CONTACT_EMAIL && (
            <p className="lead">
              Something else on your mind? Write to <ContactLink />.
            </p>
          )}
        </div>
        <div className="faq-list">
          {QUESTIONS.map(({ question, answer }) => (
            <details key={question} name="faq">
              <summary>
                {question}
                <Plus size={24} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
