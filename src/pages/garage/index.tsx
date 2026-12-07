import './index.scss'
import { useMemo } from 'react'
import { useCars } from '@/features/cars'
import {
  GarageFilters,
  GarageGrid,
  GarageGridSkeleton,
  filterCars,
  useGarageFilters,
} from '@/features/garage'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { PageHeader } from '@shared/components/ui/page-header'
import { CarIcon, PlusIcon, SearchIcon } from '@shared/components/ui/icons.tsx'

export const GaragePage = () => {
  const { data: cars, isError, isLoading } = useCars()
  const { filters, setType, setQuery, reset } = useGarageFilters()
  const filtered = useMemo(() => filterCars(cars ?? [], filters), [cars, filters])
  const hasCars = Boolean(cars?.length)

  const renderContent = () => {
    if (isLoading) return <GarageGridSkeleton />

    if (isError) return <p className="garage__error">Failed to load cars</p>

    if (!hasCars) {
      return (
        <EmptyState
          icon={<CarIcon />}
          title="No cars yet"
          description="Add your first vehicle to start tracking fuel, trips and maintenance"
          action={<CoreButton icon={<PlusIcon />}>Add car</CoreButton>}
        />
      )
    }

    if (!filtered.length) {
      return (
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
      )
    }

    return <GarageGrid cars={filtered} />
  }

  return (
    <section className="garage">
      <PageHeader
        title="Garage"
        description="All your vehicles in one place"
        actions={<CoreButton icon={<PlusIcon />}>Add car</CoreButton>}
      />
      {(isLoading || hasCars) && (
        <GarageFilters filters={filters} onTypeChange={setType} onQueryChange={setQuery} />
      )}
      {renderContent()}
    </section>
  )
}
