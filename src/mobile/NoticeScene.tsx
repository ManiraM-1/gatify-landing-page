import { Check } from 'lucide-react'
import { useState } from 'react'
import { LaterPicture } from './LaterPicture'
import { Scene } from './Scene'

export function NoticeScene() {
  const [read, setRead] = useState(false)

  return (
    <Scene
      id="notice"
      title={'No water tomorrow.\nTower B already knows.'}
      picture={<LaterPicture name="notice" alt="Tower B at dusk, with lights on in most flats" />}
    >
      <div className="m-card" aria-live="polite">
        <strong className="m-notice">No water in Tower B tomorrow, 10 AM to 2 PM</strong>
        {read ? (
          <p className="m-read">
            <Check size={20} strokeWidth={3} aria-hidden="true" />
            Read. The committee can see that.
          </p>
        ) : (
          <button type="button" className="m-button" onClick={() => setRead(true)}>
            Got it
          </button>
        )}
      </div>
    </Scene>
  )
}
