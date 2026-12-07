import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { ToastProvider } from '@shared/components/ui/toast'

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 60_000, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  })

export const LocationProbe = () => {
  const location = useLocation()
  return <div data-testid="location" hidden>{`${location.pathname}${location.search}`}</div>
}

interface Options {
  route?: string
  path?: string
  routes?: { path: string; element: ReactNode }[]
  queryClient?: QueryClient
}

export const renderWithProviders = (
  ui: ReactElement,
  { route = '/', path = '*', routes = [], queryClient = createTestQueryClient() }: Options = {},
) => {
  const result = render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route
              path={path}
              element={
                <>
                  {ui}
                  <LocationProbe />
                </>
              }
            />
            {routes.map((item) => (
              <Route
                key={item.path}
                path={item.path}
                element={
                  <>
                    {item.element}
                    <LocationProbe />
                  </>
                }
              />
            ))}
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  )

  return { ...result, queryClient }
}
