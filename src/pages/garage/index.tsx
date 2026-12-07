import './index.scss'
import { useCars } from '@/features/cars'
import { GarageGrid } from '@/features/garage'
import { CoreButton } from '@shared/components/ui/core-button'
import { PageHeader } from '@shared/components/ui/page-header'
import { PlusIcon } from '@shared/components/ui/icons.tsx'

export const GaragePage = () => {
  const { data: cars, isError } = useCars()

  return (
    <section className="garage">
      <PageHeader
        title="Garage"
        description="All your vehicles in one place"
        actions={<CoreButton icon={<PlusIcon />}>Add car</CoreButton>}
      />
      {isError && <p className="garage__error">Failed to load cars</p>}
      {cars && <GarageGrid cars={cars} />}
    </section>
  )
}
