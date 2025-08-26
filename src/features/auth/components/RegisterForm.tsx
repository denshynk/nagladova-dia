'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { api } from '@/shared/api/instance.api'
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

import { useRegisterMutation } from '../hooks'
import { RegisterShema, TypeRegisterSchema } from '../schemes'

import { AuthWrapper } from './AuthWrapper'
import { RegisterWrapper } from './RegisterWrapper'

// Тип роли с бэкенда
interface Role {
	id: string
	name: string
}

export function RegisterForm() {
	const { theme } = useTheme()
	const [recaptchaValue, setRecaptchaValue] = useState<string | null>(null)
	// Добавляем состояния для показа/скрытия пароля

	const [showPassword, setShowPassword] = useState(false)
	const [showConfirmPassword, setShowConfirmPassword] = useState(false)

	// Выпадающие списки
	const DEPARTMENTS = ['HR', 'IT', 'Finance', 'Security', 'Operations']
	const [roles, setRoles] = useState<Role[]>([])
	const [rolesLoading, setRolesLoading] = useState(false)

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

	const form = useForm<TypeRegisterSchema>({
		resolver: zodResolver(RegisterShema),
		defaultValues: {
			name: '',
			roles: [],
			tabelNumber: '',
			department: '',
			email: '',
			password: '',
			confirmPassword: ''
		}
	})

	const { register, isLoadingRegister } = useRegisterMutation()

	const onSubmit = (values: TypeRegisterSchema) => {
		if (recaptchaValue) {
			console.log({ values, recaptcha: recaptchaValue })
			register({ values, recaptcha: recaptchaValue })
		} else {
			toast.error('Будь ласка, пройдіть reCAPTCHA')
		}
		// Handle registration logic here
	}

	return (
		<RegisterWrapper
			heading='Реєстрація'
			description='Заповніть дані для створення облікового запису.'

			// backButtonHref='/auth/login'
			// backButtonLabel='Назад до входу'
		>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className='grid gap-2 space-y-2'
				>
					<div className='flex gap-2'>
						<div className='flex-1'>
							{/* ...existing code... name */}
							<FormField
								control={form.control}
								name='name'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Ім'я</FormLabel>
										<FormControl>
											<Input
												className='flex flex-1'
												disabled={isLoadingRegister}
												placeholder='Введіть ім`я'
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<div className='flex gap-2'>
							{/* ...existing code... tabelNumber */}
							<FormField
								control={form.control}
								name='tabelNumber'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Табельний номер</FormLabel>
										<FormControl>
											<Input
												disabled={isLoadingRegister}
												placeholder='Введіть табельний номер'
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							{/* ...existing code... email */}
							<FormField
								control={form.control}
								name='email'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Ел. пошта</FormLabel>
										<FormControl>
											<Input
												disabled={isLoadingRegister}
												placeholder='Введіть ел. пошту'
												type='email'
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>

					{/* Department dropdown */}
					<FormField
						control={form.control}
						name='department'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Відділ</FormLabel>
								<FormControl>
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<Button
												variant='outline'
												disabled={isLoadingRegister}
												className='justify-between'
											>
												{field.value ||
													'Оберіть відділ'}
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											align='start'
											className='w-56'
										>
											{DEPARTMENTS.map(dep => (
												<DropdownMenuItem
													key={dep}
													onClick={() =>
														field.onChange(dep)
													}
												>
													{dep}
												</DropdownMenuItem>
											))}
										</DropdownMenuContent>
									</DropdownMenu>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					{/* Role dropdown (multiple to roles: string[]) */}
					<FormField
						control={form.control}
						name='roles'
						render={({ field }) => {
							const selectedNames = roles
								.filter(r => (field.value || []).includes(r.id))
								.map(r => r.name)
								.join(', ')

							const toggleRole = (id: string) => {
								const cur: string[] = field.value || []
								const exists = cur.includes(id)
								const next = exists
									? cur.filter(x => x !== id)
									: [...cur, id]
								field.onChange(next)
							}

							return (
								<FormItem>
									<FormLabel>Ролі</FormLabel>
									<FormControl>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button
													variant='outline'
													disabled={
														isLoadingRegister ||
														rolesLoading
													}
													className='justify-between'
												>
													{selectedNames ||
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
															field.value || []
														).includes(r.id)
														return (
															<DropdownMenuItem
																key={r.id}
																onClick={e => {
																	e.preventDefault()
																	toggleRole(
																		r.id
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
									</FormControl>
									<FormMessage />
								</FormItem>
							)
						}}
					/>

					{/* ...existing code... password and confirmPassword, recaptcha, submit */}
					<FormField
						control={form.control}
						name='password'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Пароль</FormLabel>
								<FormControl>
									<div className='relative'>
										<Input
											disabled={isLoadingRegister}
											placeholder='******'
											type={
												showPassword
													? 'text'
													: 'password'
											}
											className='pr-10'
											{...field}
										/>
										<button
											type='button'
											aria-label={
												showPassword
													? 'Приховати пароль'
													: 'Показати пароль'
											}
											onClick={() =>
												setShowPassword(v => !v)
											}
											className='text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-2 my-auto grid size-6 place-items-center rounded-sm focus-visible:ring-2 focus-visible:outline-none'
										>
											{/* ...existing eye icons... */}
										</button>
									</div>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name='confirmPassword'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Підтвердження паролю</FormLabel>
								<FormControl>
									<div className='relative'>
										<Input
											disabled={isLoadingRegister}
											placeholder='******'
											type={
												showConfirmPassword
													? 'text'
													: 'password'
											}
											className='pr-10'
											{...field}
										/>
										<button
											type='button'
											aria-label={
												showConfirmPassword
													? 'Приховати пароль'
													: 'Показати пароль'
											}
											onClick={() =>
												setShowConfirmPassword(v => !v)
											}
											className='text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-2 my-auto grid size-6 place-items-center rounded-sm focus-visible:ring-2 focus-visible:outline-none'
										>
											{/* ...existing eye icons... */}
										</button>
									</div>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<div className='flex justify-center'>
						<ReCAPTCHA
							sitekey={process.env.RECAPTCHA_SITE_KEY as string}
							onChange={setRecaptchaValue}
							theme={theme === 'dark' ? 'dark' : 'light'}
							hl='uk'
						/>
					</div>
					<Button type='submit' disabled={isLoadingRegister}>
						Зареєструватися
					</Button>
				</form>
			</Form>
		</RegisterWrapper>
	)
}
