'use client'

import { useRouter } from 'next/navigation'
import { usePathname, useSearchParams } from 'next/navigation'
import {
	type ReactNode,
	createContext,
	useContext,
	useEffect,
	useRef,
	useState
} from 'react'

import { authService } from '@/features/auth/services'
import type { IUser } from '@/features/auth/types'

import { api } from '@/shared/api'

import { Loading } from '../components/ui/Loading'
import { toastMessageHandler } from '../utils'

interface UserContextType {
	user: IUser | null
	isLoading: boolean
	setUser: (user: IUser | null) => void
	refreshUser: () => Promise<void>
	logout: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<IUser | null>(null)
	const [isLoading, setIsLoading] = useState(true)
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const redirectingRef = useRef(false)

	const fetchProfile = async () => {
		try {
			const data = await api.get<IUser>('/users/profile')
			setUser(data)
		} catch (error: any) {
			const status = error?.status || error?.response?.status
			toastMessageHandler(error)
			// Если ошибка авторизации, очищаем пользователя
			setUser(null)
			// Редирект только при 401 и если не на /auth/*
			if (status === 401) {
				const isAuthPath = pathname?.startsWith('/auth')
				if (!isAuthPath) {
					redirectingRef.current = true
					const qs = searchParams?.toString()
					const next = encodeURIComponent(
						(pathname || '/') + (qs ? `?${qs}` : '')
					)
					router.replace(`/auth/login?next=${next}`)
				}
			}
		}
	}

	// Убираем зависимость от document.cookie (HttpOnly кука невидима из браузера)
	useEffect(() => {
		fetchProfile().finally(() => setTimeout(() => setIsLoading(false), 300))
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	const refreshUser = async () => {
		await fetchProfile()
	}

	const logout = async () => {
		try {
			await authService.logout()
		} finally {
			setUser(null)
			router.push('/auth/login')
		}
	}

	return (
		<UserContext.Provider
			value={{ user, isLoading, setUser, refreshUser, logout }}
		>
			{isLoading ? (
				<div className='grid min-h-dvh place-items-center p-6'>
					<Loading />
				</div>
			) : (
				children
			)}
		</UserContext.Provider>
	)
}

export function useUser() {
	const ctx = useContext(UserContext)
	if (!ctx) throw new Error('useUser must be used within UserProvider')
	return ctx
}
