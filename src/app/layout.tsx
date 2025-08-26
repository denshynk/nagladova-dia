import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import { ConditionalSidebar } from '@/shared/components/ConditionalSidebar'
import { HeaderActions } from '@/shared/components/ui'
import { ToggleTheme } from '@/shared/components/ui/ToggleTheme'
import { MainProvider } from '@/shared/providers'

import '../shared/styles/globals.css'

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin']
})

const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin']
})

export const metadata: Metadata = {
	title: {
		absolute: 'Наглядова Дія',
		template: '%s | Наглядова Дія'
	},
	description:
		'Наглядова Дія - це інструмент для візуалізації та аналізу даних.'
}

export default function RootLayout({
	children
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang='en' suppressHydrationWarning>
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased`}
			>
				<MainProvider>
					<div className='relative flex min-h-screen w-full flex-col'>
						<ConditionalSidebar>
							<div className='absolute top-5 right-5 flex gap-2'>
								<ToggleTheme />
							</div>
							<div className='flex h-screen w-full'>
								<div className='px-5 mt-5'>{children}</div>
							</div>
						</ConditionalSidebar>
					</div>
				</MainProvider>
			</body>
		</html>
	)
}
