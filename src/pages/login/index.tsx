import './index.scss'
import logo from '@shared/assets/img/logo.png'
import { CoreButton } from '@shared/components/ui/core-button'
import { GoogleIcon, TelegramIcon } from '@shared/components/ui/icons.tsx'

export const LoginPage = () => {
  return (
    <section className="login">
      <div className="login__logo">
        <img src={logo} alt="logo" />
      </div>
      <h2 className="login__title">
        Welcome to My<span>Engine</span>
      </h2>
      <p className="login__subtitle">Authorize to continue manage your cars</p>
      <div className="login__actions">
        <CoreButton size="lg" variant="secondary" className="login__google" icon={<GoogleIcon />}>
          Continue with Google
        </CoreButton>
        <CoreButton size="lg" variant="secondary" icon={<TelegramIcon />}>
          Continue with Telegram
        </CoreButton>
      </div>
    </section>
  )
}
