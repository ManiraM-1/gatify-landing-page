import { DemoProvider } from '../demo/DemoContext'
import { SiteHeader } from '../layout/SiteHeader'
import { CommitteeSection } from '../sections/CommitteeSection'
import { FaqSection } from '../sections/FaqSection'
import { FounderSection } from '../sections/FounderSection'
import { PassSection } from '../sections/PassSection'
import { TestingSection } from '../sections/TestingSection'
import { WaitlistSection } from '../sections/WaitlistSection'
import { SiteFooter } from '../layout/SiteFooter'
import { MobileHome } from '../mobile/MobileHome'
import { useSmallScreen } from '../story/usePreference'
import { GateStory } from '../film/GateStory'
import { usePageTitle } from '../layout/usePageTitle'

export function HomePage() {
  usePageTitle('Gatify | The app for gated communities')
  const small = useSmallScreen()
  if (small) return <MobileHome />
  return (
    <DemoProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <GateStory />
        <PassSection />
        <CommitteeSection />
        <TestingSection />
        <FounderSection />
        <FaqSection />
        <WaitlistSection />
      </main>
      <SiteFooter />
    </DemoProvider>
  )
}
