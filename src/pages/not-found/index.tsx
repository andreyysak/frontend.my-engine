import './index.scss'
import { useLocation, useNavigate } from 'react-router'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { SearchIcon } from '@shared/components/ui/icons.tsx'

export const NotFoundPage = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <section className="not-found">
      <span className="not-found__code" aria-hidden="true">
        404
      </span>
      <EmptyState
        icon={<SearchIcon />}
        title="Page not found"
        description={
          <>
            There is nothing at <code className="not-found__path">{pathname}</code>. The link may be
            broken or the page was removed.
          </>
        }
        action={
          <div className="not-found__actions">
            <CoreButton onClick={() => navigate('/')}>Go to dashboard</CoreButton>
            <CoreButton variant="secondary" onClick={() => navigate(-1)}>
              Go back
            </CoreButton>
          </div>
        }
      />
    </section>
  )
}
