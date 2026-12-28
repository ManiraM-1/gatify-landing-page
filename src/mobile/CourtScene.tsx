import { useState } from 'react'
import { LaterPicture } from './LaterPicture'
import { Scene } from './Scene'

const SLOTS = [
  { time: '7:00 PM', free: false },
  { time: '8:00 PM', free: true },
  { time: '9:00 PM', free: true },
  { time: '10:00 PM', free: true },
]

export function CourtScene() {
  const [booked, setBooked] = useState<string | null>(null)

  return (
    <Scene
      id="court"
      title="Book the court before you walk down."
      picture={<LaterPicture name="court" alt="A floodlit badminton court beside the clubhouse and pool" />}
    >
      <div className="m-card">
        <div className="m-card-top">
          <strong>Court 2</strong>
          {booked ? (
            <button type="button" className="m-text-button" onClick={() => setBooked(null)}>
              Cancel booking
            </button>
          ) : (
            <span>Pick a time</span>
          )}
        </div>
        <div className="m-slots">
          {SLOTS.map(({ time, free }) => (
            <button key={time} type="button" disabled={!free} aria-pressed={booked === time} onClick={() => setBooked(time)}>
              {time}
              <span>{!free ? 'Taken' : booked === time ? 'Yours' : 'Free'}</span>
            </button>
          ))}
        </div>
      </div>
    </Scene>
  )
}
