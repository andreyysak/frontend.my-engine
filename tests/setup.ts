import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import { DEFAULT_SETTINGS } from '@shared/types'

vi.mock('@shared/utils/delay.ts', () => ({ delay: () => Promise.resolve() }))

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}

beforeEach(() => {
  useSettingsStore.setState(DEFAULT_SETTINGS)
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})
