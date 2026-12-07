import { describe, expect, it } from 'vitest'
import { cx } from '@shared/utils/cx'

describe('cx', () => {
  it('joins truthy class names', () => {
    expect(cx('a', 'b')).toBe('a b')
  })

  it('skips false, null and undefined', () => {
    expect(cx('a', false, null, undefined, 'b')).toBe('a b')
  })

  it('returns an empty string without classes', () => {
    expect(cx()).toBe('')
  })
})
