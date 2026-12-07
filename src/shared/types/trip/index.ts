export interface Trip {
  id: string
  carId: string
  date: string
  odometer: number
  distance: number
  from: string
  to: string
  duration?: number
  note?: string
}
