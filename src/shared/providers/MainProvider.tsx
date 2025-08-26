'use client'

import { type PropsWithChildren } from 'react'

import { UserProvider } from '@/shared/contexts/UserContext'

import { TanstackQueryProvider } from './TanstackQueryProvider'
import { ThemeProvider } from './ThemeProvider'
import { ToastProvider } from './ToastProvider'

export function MainProvider({ children }: PropsWithChildren<unknown>) {
	return (
		<TanstackQueryProvider>
			<ThemeProvider
				attribute='class'
				defaultTheme='light'
				disableTransitionOnChange
				storageKey='nagladova-dia-theme'
			>
				<ToastProvider />
				<UserProvider>{children}</UserProvider>
			</ThemeProvider>
		</TanstackQueryProvider>
	)
}
