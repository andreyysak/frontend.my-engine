import './index.scss'
import type { FC } from 'react'
import type { Currency, DistanceUnit, VolumeUnit } from '@shared/types'
import { CURRENCY_LABELS, DISTANCE_UNIT_LABELS, VOLUME_UNIT_LABELS } from '@shared/types'
import { useSettingsStore } from '@shared/store/settings.store.ts'
import { CURRENCY_SYMBOLS } from '@shared/utils/units.ts'
import { Avatar } from '@shared/components/ui/avatar'
import { SegmentedControl } from '@shared/components/ui/segmented-control'
import { Select } from '@shared/components/ui/select'
import { ListGroup, ListItem } from '@shared/components/ui/list-item'
import { Switch } from '@shared/components/ui/switch'
import {
  BellIcon,
  CalendarIcon,
  CoinsIcon,
  FuelIcon,
  GlobeIcon,
  InfoIcon,
  RoadIcon,
  UserIcon,
} from '@shared/components/ui/icons.tsx'

const DISTANCE_OPTIONS = (Object.keys(DISTANCE_UNIT_LABELS) as DistanceUnit[]).map((value) => ({
  value,
  label: value === 'km' ? 'km' : 'mi',
}))

const VOLUME_OPTIONS = (Object.keys(VOLUME_UNIT_LABELS) as VolumeUnit[]).map((value) => ({
  value,
  label: value === 'l' ? 'L' : 'gal',
}))

const CURRENCY_OPTIONS = (Object.keys(CURRENCY_LABELS) as Currency[]).map((value) => ({
  value,
  label: `${value}, ${CURRENCY_SYMBOLS[value]}`,
}))

const PROFILE_NAME = 'Andriy Sak'
const APP_VERSION = '0.0.0'

export const SettingsList: FC = () => {
  const settings = useSettingsStore()

  return (
    <div className="settings-list">
      <div className="settings-list__profile">
        <Avatar name={PROFILE_NAME} size="xl" />
        <div className="settings-list__profile-text">
          <span className="settings-list__name">{PROFILE_NAME}</span>
          <span className="settings-list__hint">Local profile, sign-in comes with Firebase</span>
        </div>
      </div>

      <ListGroup title="Account">
        <ListItem icon={<UserIcon />} iconColor="blue" title="Profile" value={PROFILE_NAME} />
      </ListGroup>

      <ListGroup title="Reminders">
        <ListItem
          icon={<BellIcon />}
          iconColor="red"
          title="Maintenance reminders"
          description="Banners and badges for upcoming and overdue service"
          trailing={
            <Switch
              aria-label="Maintenance reminders"
              checked={settings.remindersEnabled}
              onChange={(event) => settings.update({ remindersEnabled: event.target.checked })}
            />
          }
        />
        <ListItem
          icon={<CalendarIcon />}
          iconColor="orange"
          title="Service schedule"
          to="/maintenance"
        />
      </ListGroup>

      <ListGroup title="Units">
        <ListItem
          icon={<RoadIcon />}
          iconColor="green"
          title="Distance"
          description={DISTANCE_UNIT_LABELS[settings.distanceUnit]}
          trailing={
            <SegmentedControl
              size="sm"
              options={DISTANCE_OPTIONS}
              value={settings.distanceUnit}
              onChange={(distanceUnit) => settings.update({ distanceUnit })}
              aria-label="Distance unit"
            />
          }
        />
        <ListItem
          icon={<FuelIcon />}
          iconColor="cyan"
          title="Fuel volume"
          description={VOLUME_UNIT_LABELS[settings.volumeUnit]}
          trailing={
            <SegmentedControl
              size="sm"
              options={VOLUME_OPTIONS}
              value={settings.volumeUnit}
              onChange={(volumeUnit) => settings.update({ volumeUnit })}
              aria-label="Fuel volume unit"
            />
          }
        />
        <ListItem
          icon={<CoinsIcon />}
          iconColor="purple"
          title="Currency"
          description={CURRENCY_LABELS[settings.currency]}
          trailing={
            <Select
              className="settings-list__currency"
              size="sm"
              options={CURRENCY_OPTIONS}
              value={settings.currency}
              onChange={(currency) => settings.update({ currency: currency as Currency })}
              aria-label="Currency"
            />
          }
        />
      </ListGroup>

      <ListGroup title="About">
        <ListItem icon={<GlobeIcon />} iconColor="indigo" title="Language" value="English" />
        <ListItem icon={<InfoIcon />} iconColor="gray" title="Version" value={APP_VERSION} />
      </ListGroup>
    </div>
  )
}
