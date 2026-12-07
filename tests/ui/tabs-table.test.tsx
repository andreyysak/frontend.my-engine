import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Table } from '@shared/components/ui/table'
import type { TableColumn } from '@shared/components/ui/table'
import { Tabs } from '@shared/components/ui/tabs'
import type { TabItem } from '@shared/components/ui/tabs'
import { formatCurrency } from '@shared/utils/format.ts'

type Tab = 'overview' | 'maintenance' | 'fuel' | 'trips'

const ITEMS: TabItem<Tab>[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'maintenance', label: 'Maintenance', badge: 2 },
  { value: 'fuel', label: 'Fuel', disabled: true },
  { value: 'trips', label: 'Trips' },
]

const TabsHarness = ({ onChange = () => {} }: { onChange?: (value: Tab) => void }) => {
  const [value, setValue] = useState<Tab>('overview')
  return (
    <Tabs
      aria-label="Car sections"
      items={ITEMS}
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    >
      <p>Panel {value}</p>
    </Tabs>
  )
}

describe('Tabs', () => {
  it('exposes tablist, tabs and a labelled tabpanel', () => {
    render(<TabsHarness />)

    expect(screen.getByRole('tablist', { name: 'Car sections' })).toBeInTheDocument()
    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(4)
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(tabs[0]).toHaveClass('tabs__tab--active')
    expect(tabs[1]).toHaveAttribute('aria-selected', 'false')

    const panel = screen.getByRole('tabpanel', { name: 'Overview' })
    expect(panel).toHaveTextContent('Panel overview')
    expect(tabs[0]).toHaveAttribute('aria-controls', panel.id)
  })

  it('switches tabs on click', async () => {
    const onChange = vi.fn()
    render(<TabsHarness onChange={onChange} />)

    await userEvent.click(screen.getByRole('tab', { name: /Maintenance/ }))

    expect(onChange).toHaveBeenCalledWith('maintenance')
    expect(screen.getByRole('tab', { name: /Maintenance/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel maintenance')
  })

  it('uses a roving tab index', async () => {
    render(<TabsHarness />)

    const [overview, maintenance] = screen.getAllByRole('tab')
    expect(overview).toHaveAttribute('tabindex', '0')
    expect(maintenance).toHaveAttribute('tabindex', '-1')

    await userEvent.tab()
    expect(overview).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('tabpanel')).toHaveFocus()
  })

  it('moves with arrows, Home and End, skipping disabled tabs', async () => {
    render(<TabsHarness />)
    await userEvent.tab()

    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: /Maintenance/ })).toHaveFocus()

    await userEvent.keyboard('{ArrowRight}')
    const trips = screen.getByRole('tab', { name: 'Trips' })
    expect(trips).toHaveFocus()
    expect(trips).toHaveAttribute('aria-selected', 'true')

    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus()

    await userEvent.keyboard('{ArrowLeft}')
    expect(trips).toHaveFocus()

    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus()

    await userEvent.keyboard('{End}')
    expect(trips).toHaveFocus()
  })

  it('does not select a disabled tab', async () => {
    const onChange = vi.fn()
    render(<TabsHarness onChange={onChange} />)

    const fuel = screen.getByRole('tab', { name: 'Fuel' })
    expect(fuel).toBeDisabled()
    await userEvent.click(fuel)

    expect(onChange).not.toHaveBeenCalled()
  })
})

type Row = { id: string; date: string; station?: string; total: number }

const ROWS: Row[] = [
  { id: 'a', date: 'Nov 12, 2026', station: 'OKKO', total: 2196 },
  { id: 'b', date: 'Oct 30, 2026', total: 1450.5 },
]

const COLUMNS: TableColumn<Row>[] = [
  { key: 'date', header: 'Date', accessor: 'date' },
  { key: 'station', header: 'Station', accessor: 'station' },
  { key: 'total', header: 'Total', align: 'right', render: (row) => formatCurrency(row.total, 2) },
]

describe('Table', () => {
  it('renders headers, rows and formatted values', () => {
    render(<Table caption="Fuel log" columns={COLUMNS} data={ROWS} rowKey={(row) => row.id} />)

    const table = screen.getByRole('table', { name: 'Fuel log' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Date', 'Station', 'Total'])

    const [, first, second] = within(table).getAllByRole('row')
    expect(
      within(first)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual(['Nov 12, 2026', 'OKKO', '2 196 ₴'])
    expect(within(second).getAllByRole('cell')[1]).toHaveTextContent('')
    expect(within(second).getAllByRole('cell')[2]).toHaveClass('table__cell--right')
  })

  it('shows skeleton rows while loading', () => {
    render(<Table columns={COLUMNS} data={ROWS} rowKey={(row) => row.id} loading loadingRows={3} />)

    const table = screen.getByRole('table')
    expect(table).toHaveAttribute('aria-busy', 'true')
    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(screen.queryByText('OKKO')).not.toBeInTheDocument()
  })

  it('shows the default or custom empty state', () => {
    const { rerender } = render(<Table columns={COLUMNS} data={[]} rowKey={(row) => row.id} />)

    expect(screen.getByText('No data yet')).toBeInTheDocument()
    expect(screen.getByRole('cell')).toHaveAttribute('colspan', '3')

    rerender(
      <Table columns={COLUMNS} data={[]} rowKey={(row) => row.id} empty={<p>No refuels</p>} />,
    )
    expect(screen.getByText('No refuels')).toBeInTheDocument()
  })

  it('makes rows clickable with the mouse and keyboard', async () => {
    const onRowClick = vi.fn()
    render(<Table columns={COLUMNS} data={ROWS} rowKey={(row) => row.id} onRowClick={onRowClick} />)

    const [, first, second] = screen.getAllByRole('row')
    expect(first).toHaveAttribute('tabindex', '0')

    await userEvent.click(within(first).getByText('OKKO'))
    expect(onRowClick).toHaveBeenLastCalledWith(ROWS[0])

    second.focus()
    await userEvent.keyboard('{Enter}')
    expect(onRowClick).toHaveBeenLastCalledWith(ROWS[1])
    await userEvent.keyboard(' ')
    expect(onRowClick).toHaveBeenCalledTimes(3)
  })

  it('keeps rows static without a click handler', () => {
    render(<Table columns={COLUMNS} data={ROWS} rowKey={(row) => row.id} />)

    expect(screen.getAllByRole('row')[1]).not.toHaveAttribute('tabindex')
  })
})
