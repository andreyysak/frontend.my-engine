import './index.scss'
import { Outlet } from 'react-router'

export const AuthLayout = () => {
  return (
    <section className="auth-layout">
      <div className="auth-layout__content">
        <Outlet />
      </div>
    </section>
  )
}
