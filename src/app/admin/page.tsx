'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { RegisterForm } from '@/features/auth/components'
import { useUpdateUser } from '@/features/user/mutations/useUpdateUser'
import {
	type IUserCreatedByItem,
	userService
} from '@/features/user/services/user.service'

import { api } from '@/shared/api'
import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input
} from '@/shared/components/ui'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from '@/shared/components/ui/DropdownMenu'
import { Portal } from '@/shared/components/ui/Portal'
import { useUser } from '@/shared/contexts/UserContext'

const AVAILABLE_ROLES = ['USER', 'ADMIN'] as const

// Локальний тип для UI (роли як строки)
type UserItemVM = {
	id: string
	name: string
	email: string
	roles: string[]
	isActive: boolean
	createdAt: string
	department?: string
	tabelNumber?: string
}

// Преобразование роли в название
function extractRoleName(role: any): string | null {
	if (!role) return null
	if (typeof role === 'string') return role
	if (typeof role.name === 'string') return role.name
	if (role.prole && typeof role.prole.name === 'string')
		return role.prole.name
	if (role.role && typeof role.role.name === 'string') return role.role.name
	if (typeof role.code === 'string') return role.code
	if (typeof role.key === 'string') return role.key
	if (typeof role.value === 'string') return role.value
	return null
}

function formatDate(dateStr: string): string {
	if (!dateStr) return '—'
	const d = new Date(dateStr)
	if (isNaN(d.getTime())) return '—'
	const dd = String(d.getDate()).padStart(2, '0')
	const mm = String(d.getMonth() + 1).padStart(2, '0')
	const yyyy = d.getFullYear()
	const HH = String(d.getHours()).padStart(2, '0')
	const MM = String(d.getMinutes()).padStart(2, '0')
	return `${dd}.${mm}.${yyyy} ${HH}:${MM}`
}

// Преобразует массив значений (id или имя роли) в массив id ролей согласно справочнику roles
function resolveRoleIds(values: string[], rolesList: Role[]): string[] {
    if (!Array.isArray(values) || values.length === 0) return []
    if (!Array.isArray(rolesList) || rolesList.length === 0) return values
        .map(v => {
            // если уже id (точное совпадение)
            const byId = rolesList.find(r => r.id === v)
            if (byId) return byId.id
            // иначе пробуем по имени
            const byName = rolesList.find(r => r.name === v)
            return byName ? byName.id : v
        })
        .filter((x): x is string => Boolean(x))
    return values
        .map(v => {
            const byId = rolesList.find(r => r.id === v)
            if (byId) return byId.id
            const byName = rolesList.find(r => r.name === v)
            return byName ? byName.id : v
        })
        .filter((x): x is string => Boolean(x))
}

function setsEqual(a: string[], b: string[]) {
    if (a.length !== b.length) return false
    const sa = new Set(a)
    for (const x of b) if (!sa.has(x)) return false
    return true
}

interface Role {
	id: string
	name: string
}

export default function Home() {
	const { user } = useUser()
	const [createUserForm, setCreateUserForm] = useState(false)
	const [roles, setRoles] = useState<Role[]>([])
	const [rolesLoading, setRolesLoading] = useState(false)
	const [users, setUsers] = useState<UserItemVM[]>([])
	const updateUserMutation = useUpdateUser()
	// Запоминаем исходные id ролей выбранного пользователя
	const originalRoleIdsRef = useRef<string[]>([])

	useEffect(() => {
		let mounted = true
		setRolesLoading(true)
		api.get<Role[]>('/users/roles')
			.then(data => {
				if (mounted) setRoles(data)
			})
			.catch(() => toast.error('Не вдалося завантажити ролі'))
			.finally(() => mounted && setRolesLoading(false))
		return () => {
			mounted = false
		}
	}, [])

	// Загрузка пользователей, созданных текущим пользователем
	useEffect(() => {
		let mounted = true
		userService
			.getUsersCreatedBy()
			.then(data => {
				if (!mounted) return
				// Приводим к локальному типу и нормализуем роли в строки
				const normalized: UserItemVM[] = data.map(u => {
					const rawRoles = Array.isArray((u as any).proles)
						? (u as any).proles
						: Array.isArray((u as any).roles)
							? (u as any).roles
							: []
					const roles = rawRoles
						.map(extractRoleName)
						.filter((r: string | null): r is string => Boolean(r))
					return {
						id: (u as any).id,
						name: (u as any).displayName ?? (u as any).name ?? '',
						email: (u as any).email ?? '',
						roles,
						isActive: Boolean((u as any).isActive),
						createdAt: (u as any).createdAt ?? '',
						department: (u as any).department ?? '—',
						tabelNumber: (u as any).tabelNumber ?? '—'
					}
				})
				setUsers(normalized)
			})
			.catch(() => {
				// Фоллбек на моки при ошибке
			})
		return () => {
			mounted = false
		}
	}, [user?.email])

	// Модалка деталей пользователя
	const [selectedUser, setSelectedUser] = useState<UserItemVM | null>(null)
	const [editedUser, setEditedUser] = useState<UserItemVM | null>(null)

	const openUserModal = (u: UserItemVM) => {
		setSelectedUser(u)
		setEditedUser({ ...u })
		// Сохраняем исходные id ролей (на случай, если роли не менялись)
		originalRoleIdsRef.current = resolveRoleIds(u.roles || [], roles)
	}
	const closeUserModal = () => {
		setSelectedUser(null)
		setEditedUser(null)
	}

	const toggleRole = (role: string) => {
		setEditedUser(prev => {
			if (!prev) return prev
			const hasRole = prev.roles.includes(role)
			return {
				...prev,
				roles: hasRole
					? prev.roles.filter(r => r !== role)
					: [...prev.roles, role]
			}
		})
	}

	const toggleActive = () => {
		setEditedUser(prev =>
			prev ? { ...prev, isActive: !prev.isActive } : prev
		)
	}

	const saveUser = () => {
		if (!editedUser) return
		// Получаем массив id ролей для текущего состояния
		const editedIds = resolveRoleIds(editedUser.roles || [], roles)
		// Если роли не менялись — отправляем сохраненные оригинальные id
		const roleIdsToSend = setsEqual(
			originalRoleIdsRef.current,
			editedIds
		)
			? originalRoleIdsRef.current
			: editedIds

		updateUserMutation.mutate(
			{
				id: editedUser.id,
				roleIds: roleIdsToSend,
				isActive: editedUser.isActive
			},
			{
				onSuccess: () => {
					toast.success('Зміни збережено')
					setUsers(prev =>
						prev.map(u => (u.id === editedUser.id ? editedUser : u))
					)
					closeUserModal()
					userService
						.getUsersCreatedBy()
						.then(data => {
							const normalized: UserItemVM[] = data.map(u => {
								const rawRoles = Array.isArray(
									(u as any).proles
								)
									? (u as any).proles
									: Array.isArray((u as any).roles)
										? (u as any).roles
										: []
								const roles = rawRoles
									.map(extractRoleName)
									.filter((r: string | null): r is string =>
										Boolean(r)
									)
								return {
									id: (u as any).id,
									name:
										(u as any).displayName ??
										(u as any).name ??
										'',
									email: (u as any).email ?? '',
									roles,
									isActive: Boolean((u as any).isActive),
									createdAt: (u as any).createdAt ?? '',
									department: (u as any).department ?? '—',
									tabelNumber: (u as any).tabelNumber ?? '—'
								}
							})
							setUsers(normalized)
						})
						.catch(() => {})
				},
				onError: () => {
					toast.error('Не вдалося зберегти зміни')
				}
			}
		)
	}

	// Рефетч после создания пользователя
	useEffect(() => {
		if (!createUserForm) {
			// если модалка закрылась — рефетчим список
			userService
				.getUsersCreatedBy()
				.then(data => {
					const normalized: UserItemVM[] = data.map(u => {
						const rawRoles = Array.isArray((u as any).proles)
							? (u as any).proles
							: Array.isArray((u as any).roles)
								? (u as any).roles
								: []
						const roles = rawRoles
							.map(extractRoleName)
							.filter((r: string | null): r is string =>
								Boolean(r)
							)
						return {
							id: (u as any).id,
							name:
								(u as any).displayName ?? (u as any).name ?? '',
							email: (u as any).email ?? '',
							roles,
							isActive: Boolean((u as any).isActive),
							createdAt: (u as any).createdAt ?? '',
							department: (u as any).department ?? '—',
							tabelNumber: (u as any).tabelNumber ?? '—'
						}
					})
					setUsers(normalized)
				})
				.catch(() => {})
		}
	}, [createUserForm, user?.email])

	return (
		<div className='px-5 py-5'>
			<div className='mb-4 flex flex-col items-start justify-between gap-2'>
				<h1 className='text-xl font-semibold'>
					Користувачі, створені вами
				</h1>
				<Button onClick={() => setCreateUserForm(true)}>
					Створити користувача
				</Button>
			</div>

			{/* Список пользователей */}
			{users.length === 0 ? (
				<p className='text-muted-foreground text-sm'>
					Поки що немає користувачів.
				</p>
			) : (
				<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
					{users.map(u => (
						<div
							key={u.id}
							className='bg-background cursor-pointer rounded-lg border p-4 shadow-sm transition hover:shadow'
							onClick={() => openUserModal(u)}
						>
							<div className='mb-2 flex items-center justify-between'>
								<div>
									<span
										className={`text-xs ${u.isActive ? 'text-green-600' : 'text-red-600'}`}
									>
										{u.isActive ? 'Активний' : 'Неактивний'}
									</span>
									<div className='text-sm font-medium'>
										{u.name}
									</div>
									<div className='text-muted-foreground text-xs'>
										{u.email}
									</div>
								</div>
							</div>
							<div className='text-xs'>
								Ролі:{' '}
								{Array.isArray(u.roles) && u.roles.length
									? u.roles.join(', ')
									: '—'}
							</div>
							<div className='text-muted-foreground mt-1 text-[10px]'>
								Створений: {formatDate(u.createdAt)}
							</div>
						</div>
					))}
				</div>
			)}

			{/* Модалка деталей пользователя */}
			{selectedUser && editedUser ? (
				<Portal>
					<div className='fixed inset-0 z-50 flex items-center justify-center'>
						<div
							className='absolute inset-0 bg-black/50'
							onClick={closeUserModal}
						/>
						<div
							className='bg-background relative z-50 w-full max-w-lg rounded-xl border p-4 shadow-lg'
							onClick={e => e.stopPropagation()}
						>
							<h2 className='mb-3 text-lg font-semibold'>
								Дані користувача
							</h2>
							<span className='font-medium'>
								{editedUser.tabelNumber}
							</span>
							<div className='space-y-2 text-sm'>
								<div>
									<span className='text-muted-foreground'>
										Ім'я:{' '}
									</span>

									<span className='font-medium'>
										{editedUser.name}
									</span>
								</div>
								<div>
									<span className='text-muted-foreground'>
										Ел. пошта:{' '}
									</span>
									<span className='font-medium'>
										{editedUser.email}
									</span>
								</div>
								<div>
									<span className='text-muted-foreground'>
										Статус:{' '}
									</span>
									<span
										className={`font-medium ${editedUser.isActive ? 'text-green-600' : 'text-red-600'}`}
									>
										{editedUser.isActive
											? 'Активний'
											: 'Неактивний'}
									</span>
								</div>
								{/* Role dropdown (multiple to roles: string[]) */}
								<div>
									<span className='text-muted-foreground'>
										Ролі:{' '}
									</span>
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<Button
												variant='outline'
												disabled={rolesLoading}
												className='justify-between'
											>
												{(editedUser.roles || [])
													.map(
														id =>
															roles.find(
																r => r.id === id
															)?.name || id
													)
													.join(', ') ||
													(rolesLoading
														? 'Завантаження ролей...'
														: 'Оберіть ролі')}
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											align='start'
											className='w-56'
										>
											{roles.length === 0 &&
											!rolesLoading ? (
												<DropdownMenuItem disabled>
													Немає доступних ролей
												</DropdownMenuItem>
											) : (
												roles.map(r => {
													const checked = (
														editedUser.roles || []
													).some(
														x =>
															x === r.id ||
															x === r.name
													)
													return (
														<DropdownMenuItem
															key={r.id}
															onClick={(
																e: any
															) => {
																e.preventDefault()
																setEditedUser(
																	prev => {
																		if (
																			!prev
																		)
																			return prev
																		const has =
																			prev.roles.some(
																				x =>
																					x ===
																						r.id ||
																					x ===
																						r.name
																			)
																		return {
																			...prev,
																			roles: has
																				? prev.roles.filter(
																						x =>
																							x !==
																								r.id &&
																							x !==
																								r.name
																					)
																				: [
																						...prev.roles,
																						r.id
																					]
																		}
																	}
																)
															}}
															className='flex items-center gap-2'
														>
															<span className='grid size-4 place-items-center rounded border'>
																{checked
																	? '✓'
																	: null}
															</span>
															<span>
																{r.name}
															</span>
														</DropdownMenuItem>
													)
												})
											)}
										</DropdownMenuContent>
									</DropdownMenu>
								</div>{' '}
								{/* close roles row */}
							</div>{' '}
							{/* close space-y-2 */}
							<div className='mt-4 rounded-md border p-3'>
								<div className='flex items-center justify-between'>
									<div className='text-sm font-medium'>
										Обліковий запис
									</div>
									<label className='flex items-center gap-2 text-sm'>
										<input
											type='checkbox'
											checked={editedUser.isActive}
											onChange={toggleActive}
											className='size-4'
										/>
										<span>
											{editedUser.isActive
												? 'Увімкнено'
												: 'Вимкнено'}
										</span>
									</label>
								</div>
							</div>
							<div className='mt-4 flex justify-end gap-2'>
								<Button
									variant='outline'
									onClick={closeUserModal}
								>
									Скасувати
								</Button>
								<Button onClick={saveUser}>Зберегти</Button>
							</div>
						</div>{' '}
						{/* close bg card */}
					</div>{' '}
					{/* close fixed wrapper */}
				</Portal>
			) : null}

			{/* Стара форма создания пользователя */}
			{createUserForm ? (
				<Portal>
					<div className='fixed inset-0 z-50 mx-auto flex h-screen w-full items-center justify-center'>
						<div
							className='absolute inset-0 bg-black/50'
							onClick={() => setCreateUserForm(false)}
						/>
						<div className='relative z-50'>
							<RegisterForm />
						</div>
					</div>
				</Portal>
			) : null}
		</div>
	)
}
