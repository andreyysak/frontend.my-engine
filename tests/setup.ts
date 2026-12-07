import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import { DEFAULT_SETTINGS } from '@shared/types'

vi.mock('@shared/utils/delay.ts', () => ({ delay: () => Promise.resolve() }))

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}

if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

beforeEach(() => {
  useSettingsStore.setState(DEFAULT_SETTINGS)
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})
