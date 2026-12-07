import './index.scss'
import { SettingsList } from '@/features/settings'
import { PageHeader } from '@shared/components/ui/page-header'

export const SettingsPage = () => {
  return (
    <section className="settings">
      <PageHeader title="Settings" description="Profile, reminders and units" />
      <SettingsList />
    </section>
  )
}
