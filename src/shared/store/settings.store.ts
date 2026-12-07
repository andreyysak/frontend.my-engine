import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings } from '@shared/types'
import { DEFAULT_SETTINGS } from '@shared/types'

interface SettingsStoreState extends AppSettings {
  update: (changes: Partial<AppSettings>) => void
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (changes) => set(changes),
    }),
    { name: 'my-engine-settings', version: 1 },
  ),
)
