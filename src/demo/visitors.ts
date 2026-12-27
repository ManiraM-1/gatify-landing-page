export type Vehicle = 'van' | 'suv' | 'bike'

export interface Visitor {
  name: string
  initials: string
  kind: string
  reason: string
  vehicle: Vehicle
}

export const VISITORS: Visitor[] = [
  { name: 'Ravi Kumar', initials: 'RK', kind: 'Plumber', reason: 'Kitchen sink leak', vehicle: 'van' },
  { name: 'Food delivery', initials: 'FD', kind: 'Delivery', reason: 'One order for B-1204', vehicle: 'bike' },
  { name: 'Kavya and Arjun', initials: 'KA', kind: 'Guests', reason: 'Here for dinner', vehicle: 'suv' },
]

export const FLAT = 'B-1204'
export const RESIDENT = 'Ananya'
export const SOCIETY = 'Sitara Greens'
