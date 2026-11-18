import './index.scss'
import logo from '@/shared/assets/img/logo.png'
import {
  FuelIcon,
  MaintenanceIcon,
  GarageIcon,
  SearchIcon,
  SettingsIcon,
} from '@shared/components/ui/icons.tsx'
import { NavLink } from 'react-router'
import { CoreInput } from '@shared/components/ui/core-input'
import { Avatar } from '@shared/components/ui/avatar'

export const Header = () => {
  return (
    <header className="header">
      <NavLink to="/" className="header__logo">
        <img className="header__logo-img" src={logo} alt="My Engine logo" />
        <span className="header__logo-title">
          My <span className="header__logo-accent">Engine</span>
        </span>
      </NavLink>

      <nav className="header__navigation">
        <NavLink to="/fuel">
          <FuelIcon />
          Fuel
        </NavLink>
        <NavLink to="/maintenance">
          <MaintenanceIcon />
          Maintenance
        </NavLink>
        <NavLink to="/garage">
          <GarageIcon />
          Garage
        </NavLink>
      </nav>

      <div className="header__actions">
        <CoreInput
          className="header__search"
          type="search"
          size="sm"
          rounded
          icon={<SearchIcon />}
          placeholder="Search in system"
          aria-label="Search in system"
        />
        <NavLink to="/settings" className="header__link">
          <SettingsIcon />
        </NavLink>
        <Avatar name="Andriy Sak" />
      </div>
    </header>
  )
}
