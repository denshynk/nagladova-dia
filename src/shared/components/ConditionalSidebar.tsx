'use client'

import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'

import { AppSidebar } from '@/shared/components/app-sidebar'
import { SidebarProvider } from '@/shared/components/ui/sidebar'

interface ConditionalSidebarProps {
	children: ReactNode
}

export function ConditionalSidebar({ children }: ConditionalSidebarProps) {
	const pathname = usePathname()

	// Скрываем сайдбар на страницах авторизации
	if (pathname.startsWith('/auth')) {
		return <>{children}</>
	}

	return (
		<SidebarProvider>
			<AppSidebar />
			<main className='w-full'>{children}</main>
		</SidebarProvider>
	)
}
