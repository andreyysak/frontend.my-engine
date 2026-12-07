import './index.scss'
import { useMemo } from 'react'
import { useCars } from '@/features/cars'
import { GarageFilters, GarageGrid, filterCars, useGarageFilters } from '@/features/garage'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { PageHeader } from '@shared/components/ui/page-header'
import { PlusIcon, SearchIcon } from '@shared/components/ui/icons.tsx'

export const GaragePage = () => {
  const { data: cars, isError } = useCars()
  const { filters, setType, setQuery, reset } = useGarageFilters()
  const filtered = useMemo(() => filterCars(cars ?? [], filters), [cars, filters])

  return (
    <section className="garage">
      <PageHeader
        title="Garage"
        description="All your vehicles in one place"
        actions={<CoreButton icon={<PlusIcon />}>Add car</CoreButton>}
      />
      <GarageFilters filters={filters} onTypeChange={setType} onQueryChange={setQuery} />
      {isError && <p className="garage__error">Failed to load cars</p>}
      {cars &&
        (filtered.length > 0 ? (
          <GarageGrid cars={filtered} />
        ) : (
          <EmptyState
            icon={<SearchIcon />}
            title="Nothing found"
            description="Try another type or search query"
            action={
              <CoreButton variant="secondary" onClick={reset}>
                Reset filters
              </CoreButton>
            }
          />
        ))}
    </section>
  )
}
