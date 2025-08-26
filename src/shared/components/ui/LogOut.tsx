'use client'

import { useRouter } from 'next/navigation'

import { authService } from '@/features/auth/services'

import { Button } from './Button'

export function LogOut() {
	const router = useRouter()

	return (
		<Button
			onClick={async () => {
				await authService.logout()
				router.push('/auth/login')
			}}
		>
			Вийти
		</Button>
	)
}
