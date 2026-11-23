import { create } from 'zustand'

interface AnalyticsStoreState {
  carId: string | 'all'
  setCarId: (id: string | 'all') => void
}

export const useAnalyticsStore = create<AnalyticsStoreState>((set) => ({
  carId: 'all',
  setCarId: (id: string | 'all') => set({ carId: id }),
}))
