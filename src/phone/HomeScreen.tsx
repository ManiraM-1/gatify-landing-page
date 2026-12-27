import { CalendarDays, ChevronRight, ReceiptIndianRupee, UserRoundCheck, Wrench } from 'lucide-react'
import { FLAT, RESIDENT, SOCIETY } from '../demo/visitors'
import { useDemo } from '../demo/DemoContext'
import { LIGHT_STATUS } from '../demo/wording'
import type { ScreenName } from '../story/chapters'
import { GateCard } from './GateCard'

export function HomeScreen({ onNavigate }: { onNavigate: (screen: ScreenName) => void }) {
  const { state } = useDemo()
  return (
    <>
      <header className="app-head">
        <p>
          {FLAT}, {SOCIETY}
        </p>
        <strong>Good evening, {RESIDENT}</strong>
      </header>
      <GateCard />
      <ul className="app-list">
        <li>
          <span className="app-icon">
            <UserRoundCheck size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>Meena Devi, cook</strong>
            <span>In since 6:02 PM, daily pass</span>
          </div>
        </li>
        <li>
          <span className="app-icon">
            <CalendarDays size={18} aria-hidden="true" />
          </span>
          <button type="button" onClick={() => onNavigate('book')}>
            <strong>{state.courtSlot ? `Badminton at ${state.courtSlot} PM` : 'Badminton court 2'}</strong>
            <span>{state.courtSlot ? 'Court 2 is booked for you' : 'Free this evening'}</span>
          </button>
          <ChevronRight size={17} aria-hidden="true" />
        </li>
        <li>
          <span className="app-icon">
            <Wrench size={18} aria-hidden="true" />
          </span>
          <button type="button" onClick={() => onNavigate('help')}>
            <strong>Street light 14</strong>
            <span>{LIGHT_STATUS[state.light]}</span>
          </button>
          <ChevronRight size={17} aria-hidden="true" />
        </li>
        <li>
          <span className="app-icon">
            <ReceiptIndianRupee size={18} aria-hidden="true" />
          </span>
          <div>
            <strong>December maintenance</strong>
            <span>₹4,250, due 10 January</span>
          </div>
        </li>
      </ul>
    </>
  )
}
