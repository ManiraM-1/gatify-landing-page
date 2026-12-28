import { Plus } from 'lucide-react'
import { QUESTIONS } from './questions'
import './closing.css'

export function FaqSection() {
  return (
    <section className="faq" id="faq">
      <div className="page faq-grid">
        <div>
          <h2>Questions people ask.</h2>
          <p className="lead">
            Something else on your mind? Write to <a href="mailto:hello@gatify.in">hello@gatify.in</a>.
          </p>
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
