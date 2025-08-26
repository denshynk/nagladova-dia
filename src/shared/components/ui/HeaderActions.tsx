'use client'

import { usePathname } from 'next/navigation'

import { AdminButton } from './AdminButton'
import { LogOut } from './LogOut'

export function HeaderActions() {
	const pathname = usePathname()

	if (pathname.startsWith('/auth')) return null

	return (
		<div className='flex gap-2'>
			<AdminButton />
			<LogOut />
		</div>
	)
}
