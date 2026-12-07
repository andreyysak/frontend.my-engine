import './index.scss'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import logo from '@/shared/assets/img/logo.png'
import {
  FuelIcon,
  MaintenanceIcon,
  GarageIcon,
  MenuIcon,
  RoadIcon,
  SearchIcon,
  SettingsIcon,
} from '@shared/components/ui/icons.tsx'
import { NavLink } from 'react-router'
import { CoreInput } from '@shared/components/ui/core-input'
import { Avatar } from '@shared/components/ui/avatar'
import { Drawer } from '@shared/components/ui/drawer'
import { IconButton } from '@shared/components/ui/icon-button'

type NavItem = {
  to: string
  label: string
  icon: ReactNode
}

const NAV_ITEMS: NavItem[] = [
  { to: '/fuel', label: 'Fuel', icon: <FuelIcon /> },
  { to: '/trips', label: 'Trips', icon: <RoadIcon /> },
  { to: '/maintenance', label: 'Maintenance', icon: <MaintenanceIcon /> },
  { to: '/garage', label: 'Garage', icon: <GarageIcon /> },
]

const DESKTOP_QUERY = '(min-width: 768px)'

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY)
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="header">
      <NavLink to="/" className="header__logo">
        <img className="header__logo-img" src={logo} alt="My Engine logo" />
        <span className="header__logo-title">
          My <span className="header__logo-accent">Engine</span>
        </span>
      </NavLink>

      <nav className="header__navigation" aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} title={item.label}>
            {item.icon}
            <span className="header__nav-label">{item.label}</span>
          </NavLink>
        ))}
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
        <NavLink to="/settings" className="header__link" aria-label="Settings">
          <SettingsIcon />
        </NavLink>
        <Avatar name="Andriy Sak" />
        <IconButton
          className="header__burger"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          icon={<MenuIcon />}
          onClick={() => setMenuOpen(true)}
        />
      </div>

      <Drawer open={menuOpen} onClose={closeMenu} title="Menu">
        <CoreInput
          className="header__drawer-search"
          type="search"
          rounded
          icon={<SearchIcon />}
          placeholder="Search in system"
          aria-label="Search in system"
        />
        <nav className="header__drawer-nav" aria-label="Mobile">
          {[...NAV_ITEMS, { to: '/settings', label: 'Settings', icon: <SettingsIcon /> }].map(
            (item) => (
              <NavLink key={item.to} to={item.to} onClick={closeMenu}>
                {item.icon}
                {item.label}
              </NavLink>
            ),
          )}
        </nav>
      </Drawer>
    </header>
  )
}
