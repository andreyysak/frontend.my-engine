import './index.scss'
import { useEffect } from 'react'
import { isRouteErrorResponse, useLocation, useNavigate, useRouteError } from 'react-router'
import { cx } from '@shared/utils/cx'
import { CoreButton } from '@shared/components/ui/core-button'
import { EmptyState } from '@shared/components/ui/empty-state'
import { AlertIcon } from '@shared/components/ui/icons.tsx'

const getMessage = (error: unknown) => {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`
  if (error instanceof Error) return error.message
  return 'Unknown error'
}

interface Props {
  fullScreen?: boolean
}

export const RouteError = ({ fullScreen = false }: Props) => {
  const error = useRouteError()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    console.error('[RouteError]', error)
  }, [error])

  const retry = () => navigate(`${location.pathname}${location.search}`, { replace: true })

  return (
    <section className={cx('route-error', fullScreen && 'route-error--full')} role="alert">
      <EmptyState
        icon={<AlertIcon />}
        title="Something went wrong"
        description={
          <>
            This part of the app crashed. Try again or go back to the dashboard.
            <span className="route-error__message">{getMessage(error)}</span>
          </>
        }
        action={
          <div className="route-error__actions">
            <CoreButton onClick={retry}>Try again</CoreButton>
            <CoreButton variant="secondary" onClick={() => navigate('/')}>
              Go to dashboard
            </CoreButton>
          </div>
        }
      />
    </section>
  )
}
