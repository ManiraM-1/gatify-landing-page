import type { ReactNode } from 'react'
import './phone.css'

export function PhoneFrame({ children, time = '6:42' }: { children: ReactNode; time?: string }) {
  return (
    <div className="phone">
      <div className="phone-glass">
        <div className="phone-status" aria-hidden="true">
          <span>{time}</span>
          <span className="phone-camera" />
          <svg width="40" height="12" viewBox="0 0 40 12" fill="currentColor">
            <rect x="0" y="7" width="3" height="5" rx="1" />
            <rect x="4.5" y="4.5" width="3" height="7.5" rx="1" />
            <rect x="9" y="2" width="3" height="10" rx="1" />
            <rect x="18.6" y="1.6" width="18" height="8.8" rx="2.6" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <rect x="20.4" y="3.4" width="11" height="5.2" rx="1.2" />
            <rect x="37.6" y="4.4" width="1.6" height="3.2" rx="0.8" />
          </svg>
        </div>
        {children}
      </div>
    </div>
  )
}
