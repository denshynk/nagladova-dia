import { Metadata } from 'next'

import { SettingsForm } from '@/features/user/components'

export const metadata: Metadata = {
	title: 'Налаштування',
	description: 'Сторінка налаштувань користувача'
}

export default function SettingsPage() {
	return <SettingsForm />
}
