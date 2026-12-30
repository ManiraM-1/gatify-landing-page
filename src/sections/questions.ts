import { WAITLIST_OPEN } from '../contact'

export const QUESTIONS = [
  {
    question: 'When can our society start using it?',
    answer: WAITLIST_OPEN
      ? 'There’s no launch date yet. Societies on the waitlist will hear first, and we’d like the first few to help us test it at a real gate.'
      : 'There’s no launch date yet, and the waitlist isn’t open. When it’s ready, we’d like the first few societies to help us test it at a real gate.',
  },
  {
    question: 'What will it cost?',
    answer: WAITLIST_OPEN ? 'We haven’t set a price. Joining the waitlist is free and doesn’t commit you to anything.' : 'We haven’t set a price yet.',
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
