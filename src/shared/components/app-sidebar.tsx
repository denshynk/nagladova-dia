'use client'

import {
	BarChart3,
	ChevronsLeft,
	FileText,
	Home,
	LogOut,
	Moon,
	Settings,
	Shield,
	Sun,
	User,
	Users
} from 'lucide-react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useUser } from '@/shared/contexts/UserContext'

import { Button } from './ui/Button'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from './ui/DropdownMenu'
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
	useSidebar
} from './ui/sidebar'

const menuItems = [
	{
		title: 'Панель',
		icon: Home,
		href: '/dashboard'
	},
	{
		title: 'Користувачі',
		icon: Users,
		href: '/dashboard/users'
	},
	{
		title: 'Звіти',
		icon: FileText,
		href: '/dashboard/reports'
	},
	{
		title: 'Аналітика',
		icon: BarChart3,
		href: '/dashboard/analytics'
	},
	{
		title: 'Налаштування',
		icon: Settings,
		href: '/dashboard/settings'
	}
]

export function AppSidebar() {
	const { user, logout } = useUser()
	const router = useRouter()
	const [isDropdownOpen, setIsDropdownOpen] = useState(false)
	const { state, setOpen } = useSidebar()
	const { resolvedTheme, setTheme } = useTheme()

	const handleAdminClick = () => {
		router.push('/admin')
		setIsDropdownOpen(false)
	}

	const handleLogout = async () => {
		await logout()
		setIsDropdownOpen(false)
	}

	const handleToggleTheme = () => {
		setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
	}

	return (
		<Sidebar
			variant='floating'
			collapsible='icon'
			onClick={() => state === 'collapsed' && setOpen(true)}
		>
			<SidebarHeader className='overflow-hidden p-2'>
				<div className='flex items-center gap-2'>
					<DropdownMenu
						open={isDropdownOpen}
						onOpenChange={setIsDropdownOpen}
					>
						<DropdownMenuTrigger asChild>
							<Button
								variant='ghost'
								className='h-auto flex-1 justify-start px-2 py-1.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0'
							>
								<div className='flex w-full items-center gap-2 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0'>
									<div className='bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-full group-data-[collapsible=icon]:mx-auto'>
										<User className='size-4' />
									</div>
									<div className='flex flex-col items-start text-left group-data-[collapsible=icon]:hidden'>
										<span className='truncate text-sm font-medium' suppressHydrationWarning>
											{user?.displayName || 'Користувач'}
										</span>
										<span className='text-muted-foreground truncate text-xs' suppressHydrationWarning>
											{user?.email || 'user@example.com'}
										</span>
									</div>
								</div>
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							className='w-56'
							side='right'
							align='start'
						>
							{user?.role === 'ADMIN' && (
								<>
									<DropdownMenuItem
										onClick={handleAdminClick}
									>
										<Shield className='mr-2 size-4' />
										Адмін-панель
									</DropdownMenuItem>
									<DropdownMenuSeparator />
								</>
							)}
							<DropdownMenuItem onClick={handleToggleTheme}>
								{resolvedTheme === 'dark' ? (
									<Sun className='mr-2 size-4' />
								) : (
									<Moon className='mr-2 size-4' />
								)}
								Перемкнути тему
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={handleLogout}>
								<LogOut className='mr-2 size-4' />
								Вийти
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>

					{/* Кнопка сворачивания */}
					<Button
						aria-label='Collapse sidebar'
						title='Згорнути сайдбар'
						variant='ghost'
						size='icon'
						className='shrink-0 group-data-[state=collapsed]:hidden'
						onClick={() => setOpen(false)}
					>
						<ChevronsLeft className='size-4' />
					</Button>
				</div>
			</SidebarHeader>

			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>Навігація</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{menuItems.map(item => (
								<SidebarMenuItem key={item.href}>
									<SidebarMenuButton asChild>
										<Link href={item.href}>
											<item.icon className='size-4' />
											<span>{item.title}</span>
										</Link>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>

			{/* Рейка для открытия при клике в свернутом состоянии */}
			<SidebarRail />
		</Sidebar>
	)
}
