import { CalendarDays, House, Megaphone, Wrench, type LucideIcon } from 'lucide-react'
import type { ScreenName } from '../story/chapters'
import { BookScreen } from './BookScreen'
import { HelpScreen } from './HelpScreen'
import { HomeScreen } from './HomeScreen'
import { NoticesScreen } from './NoticesScreen'
import './phone.css'

const TABS: { screen: ScreenName; label: string; icon: LucideIcon }[] = [
  { screen: 'home', label: 'Home', icon: House },
  { screen: 'book', label: 'Book', icon: CalendarDays },
  { screen: 'help', label: 'Repairs', icon: Wrench },
  { screen: 'notices', label: 'Notices', icon: Megaphone },
]

interface Props {
  screen: ScreenName
  onNavigate: (screen: ScreenName) => void
}

export function ResidentApp({ screen, onNavigate }: Props) {
  return (
    <div className="app" role="group" aria-label="Gatify resident app, working demo">
      <div className="app-body" key={screen}>
        {screen === 'home' && <HomeScreen onNavigate={onNavigate} />}
        {screen === 'book' && <BookScreen />}
        {screen === 'help' && <HelpScreen />}
        {screen === 'notices' && <NoticesScreen />}
      </div>
      <nav className="app-tabs" aria-label="App sections">
        {TABS.map(({ screen: name, label, icon: Icon }) => (
          <button key={name} type="button" aria-current={screen === name ? 'page' : undefined} onClick={() => onNavigate(name)}>
            <Icon size={21} strokeWidth={screen === name ? 2.2 : 1.7} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
}
