import { CalendarDays, DoorOpen, Megaphone, Wrench, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useDemo } from '../demo/DemoContext'
import { EARLIER_ENTRIES, type DemoState } from '../demo/state'
import { LIGHT_STATUS } from '../demo/wording'
import './committee.css'

type View = 'visitors' | 'repairs' | 'bookings' | 'notices'

interface Row {
  key: string
  cells: string[]
  status: string
  tone: 'good' | 'wait' | 'stop' | 'plain'
  yours?: boolean
}

interface ViewContent {
  label: string
  icon: LucideIcon
  columns: string[]
  hint: string
  rows: (state: DemoState) => Row[]
}

const VIEWS: Record<View, ViewContent> = {
  visitors: {
    label: 'Gate register',
    icon: DoorOpen,
    columns: ['Visitor', 'Flat', 'Time', 'How'],
    hint: 'Let someone in on the phone above and they appear here.',
    rows: (state) =>
      state.register.slice(0, 8).map((entry, index) => ({
        key: `${state.register.length - index}`,
        cells: [`${entry.name}`, entry.flat, entry.time, entry.how],
        status: entry.status,
        tone: entry.status === 'Inside' ? 'good' : entry.status === 'Left' ? 'plain' : 'stop',
        yours: index < state.register.length - EARLIER_ENTRIES,
      })),
  },
  repairs: {
    label: 'Repairs',
    icon: Wrench,
    columns: ['Complaint', 'From', 'Given to', 'Raised'],
    hint: 'Report the street light on the phone above and it appears here.',
    rows: (state) => [
      ...(state.light === 'broken'
        ? []
        : [
            {
              key: 'light',
              cells: ['Street light 14 is out', 'B-1204', state.light === 'sent' ? 'Nobody yet' : 'Imran', 'Today, 6:44 PM'],
              status: state.light === 'fixed' ? 'Fixed' : LIGHT_STATUS[state.light],
              tone: state.light === 'fixed' ? ('good' as const) : ('wait' as const),
              yours: true,
            },
          ]),
      { key: 'fan', cells: ['Exhaust fan not working', 'B-1204', 'Imran', 'Today, 9:10 AM'], status: 'Visit tomorrow', tone: 'wait' },
      { key: 'seep', cells: ['Seepage near the lift lobby', 'A-0301', 'Prakash', '25 Dec'], status: 'In progress', tone: 'wait' },
      { key: 'lift', cells: ['Lift 2 makes a grinding noise', 'B-0906', 'Lift company', '20 Dec'], status: 'Fixed', tone: 'good' },
      { key: 'tap', cells: ['Garden tap left running', 'Villa 2', 'Prakash', '19 Dec'], status: 'Fixed', tone: 'good' },
    ],
  },
  bookings: {
    label: 'Bookings',
    icon: CalendarDays,
    columns: ['Place', 'Flat', 'Day', 'Time'],
    hint: 'Book court 2 on the phone above and it appears here.',
    rows: (state) => [
      ...(state.courtSlot
        ? [
            {
              key: 'yours',
              cells: ['Badminton, court 2', 'B-1204', 'Today', `${state.courtSlot} PM`],
              status: 'Booked',
              tone: 'good' as const,
              yours: true,
            },
          ]
        : []),
      { key: 'c1', cells: ['Badminton, court 2', 'A-1102', 'Today', '7:00 PM'], status: 'Booked', tone: 'good' },
      { key: 'c0', cells: ['Badminton, court 1', 'Office', 'Till 30 Dec', 'All day'], status: 'Being repainted', tone: 'plain' },
      { key: 'hall', cells: ['Clubhouse hall', 'Villa 3', '31 Dec', '7 PM to 1 AM'], status: 'Needs approval', tone: 'wait' },
      { key: 'pool', cells: ['Pool, children’s class', 'Office', 'Every Saturday', '8 AM'], status: 'Booked', tone: 'good' },
    ],
  },
  notices: {
    label: 'Notices',
    icon: Megaphone,
    columns: ['Notice', 'For', 'Posted by', 'When'],
    hint: 'Mark the water notice as read on the phone above.',
    rows: (state) => [
      {
        key: 'water',
        cells: ['No water tomorrow, 10 AM to 2 PM', 'Tower B', 'Secretary', 'Today, 6:22 PM'],
        status: state.noticeRead ? 'Read by B-1204' : 'Posted',
        tone: state.noticeRead ? 'good' : 'plain',
        yours: state.noticeRead,
      },
      { key: 'fest', cells: ['Sankranti on the clubhouse lawn', 'Everyone', 'Cultural committee', 'Yesterday'], status: 'Posted', tone: 'plain' },
      { key: 'park', cells: ['Visitor parking moves to Tower C', 'Everyone', 'Secretary', '24 Dec'], status: 'Posted', tone: 'plain' },
      { key: 'meet', cells: ['Annual general meeting, 10 January', 'Owners', 'Secretary', '21 Dec'], status: 'Posted', tone: 'plain' },
    ],
  },
}

const ORDER: View[] = ['visitors', 'repairs', 'bookings', 'notices']

function Cell({ column, children }: { column: string; children: ReactNode }) {
  return <td data-column={column}>{children}</td>
}

export function CommitteeSection() {
  const { state } = useDemo()
  const [view, setView] = useState<View>('visitors')
  const content = VIEWS[view]
  const rows = content.rows(state)
  const touched = rows.some((row) => row.yours)

  return (
    <section className="committee" id="committee">
      <div className="page">
        <div className="committee-head">
          <h2>Everything you just did, as the committee sees it.</h2>
          <p>
            The secretary doesn’t chase the guard for the register or scroll a chat for complaints. It’s written down as it happens, so
            the monthly meeting starts with facts.
          </p>
        </div>
        <div className="desk" role="group" aria-label="Committee dashboard, working demo">
          <aside>
            <p className="desk-name">Sitara Greens</p>
            <div className="desk-nav">
              {ORDER.map((name) => {
                const { icon: Icon, label } = VIEWS[name]
                return (
                  <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>
                    <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                    {label}
                  </button>
                )
              })}
            </div>
          </aside>
          <div className="desk-main">
            <h3>{content.label}</h3>
            <p className="desk-hint">{touched ? 'The highlighted entries are yours.' : content.hint}</p>
            <table>
              <thead>
                <tr>
                  {content.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key} data-yours={row.yours ?? false}>
                    {row.cells.map((cell, index) => (
                      <Cell key={content.columns[index]} column={content.columns[index]}>
                        {cell}
                      </Cell>
                    ))}
                    <Cell column="Status">
                      <span className="tag" data-tone={row.tone}>
                        {row.status}
                      </span>
                    </Cell>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
