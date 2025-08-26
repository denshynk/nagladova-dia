import { Metadata } from 'next'

import { LoginForm } from '@/features/auth/components'

export const metadata: Metadata = {
	title: 'Вхід',
	description: 'Створіть новий обліковий запис'
}

export default function LoginPage() {
	return (
		<div className='flex h-screen w-screen items-center justify-center'>
			<LoginForm />
		</div>
	)
}
