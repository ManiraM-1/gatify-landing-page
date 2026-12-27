import { Plus } from 'lucide-react'
import './closing.css'

const QUESTIONS = [
  {
    question: 'When can our society start using it?',
    answer: 'There’s no launch date yet. Societies on the waitlist will hear first, and we’d like the first few to help us test it at a real gate.',
  },
  {
    question: 'What will it cost?',
    answer: 'We haven’t set a price. Joining the waitlist is free and doesn’t commit you to anything.',
  },
  {
    question: 'Will our guards need their own smartphones?',
    answer: 'No. The guard’s screen is designed for one phone or tablet that stays at the gate, with large keys and very little typing.',
  },
  {
    question: 'Can residents pay maintenance through it?',
    answer: 'Not yet. The office can record dues and mark them as paid.',
  },
  {
    question: 'Can another society see our residents or visitors?',
    answer: 'No. Every record belongs to one society, and people only see the society they’ve been added to.',
  },
  {
    question: 'Does it suit villas as well as apartments?',
    answer: 'Yes. A home can be a flat or a villa, and the gate, bookings, repairs and notices work the same way for both.',
  },
]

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
