'use client'

import { useRouter } from 'next/navigation'

import { useUser } from '@/shared/contexts/UserContext'

import { Button } from './Button'

export function AdminButton() {
	const router = useRouter()
	const user = useUser()

	return (
		<>
			{user.user?.role === 'ADMIN' && (
				<Button
					onClick={async () => {
						router.push('/admin')
					}}
				>
					Адмін
				</Button>
			)}
		</>
	)
}
