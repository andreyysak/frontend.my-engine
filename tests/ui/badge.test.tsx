import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from '@shared/components/ui/badge'

describe('Badge', () => {
  it('renders the label with variant and size classes', () => {
    render(<Badge variant="success">Active</Badge>)

    const badge = screen.getByText('Active')
    expect(badge).toHaveClass('badge', 'badge--success', 'badge--md')
  })

  it('renders a decorative dot', () => {
    const { container } = render(<Badge dot>Soon</Badge>)

    expect(container.querySelector('.badge__dot')).toHaveAttribute('aria-hidden', 'true')
  })
})
