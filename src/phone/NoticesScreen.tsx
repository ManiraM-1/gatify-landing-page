import { Check } from 'lucide-react'
import { useDemo } from '../demo/DemoContext'

export function NoticesScreen() {
  const { state, dispatch } = useDemo()
  return (
    <>
      <header className="app-head">
        <p>From the committee</p>
        <strong>Notices</strong>
      </header>
      <section className="app-panel notice" data-read={state.noticeRead}>
        <p className="notice-meta">Posted 20 minutes ago</p>
        <strong>No water in Tower B tomorrow, 10 AM to 2 PM</strong>
        <p>The overhead tanks are being cleaned. Please store what you need tonight. Tankers will be at the gate if work runs late.</p>
        <button type="button" className="app-button" disabled={state.noticeRead} onClick={() => dispatch({ type: 'readNotice' })}>
          {state.noticeRead ? (
            <>
              <Check size={17} strokeWidth={2.6} aria-hidden="true" /> Read
            </>
          ) : (
            'Got it'
          )}
        </button>
        {state.noticeRead && (
          <p className="panel-note">
            <button type="button" className="text-button" onClick={() => dispatch({ type: 'unreadNotice' })}>
              Mark as unread
            </button>
          </p>
        )}
      </section>
      <section className="app-panel app-panel--quiet">
        <div className="panel-title panel-title--stack">
          <strong>Sankranti on the clubhouse lawn</strong>
          <span>14 January from 4 PM. Kites, food stalls and rangoli.</span>
        </div>
      </section>
      <section className="app-panel app-panel--quiet">
        <div className="panel-title panel-title--stack">
          <strong>Visitor parking moves to Tower C</strong>
          <span>From Monday, for two weeks</span>
        </div>
      </section>
    </>
  )
}
