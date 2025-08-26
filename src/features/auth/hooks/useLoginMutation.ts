import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import type { IUser } from '@/features/auth/types'

import { useUser } from '@/shared/contexts/UserContext'
import { toastMessageHandler } from '@/shared/utils'

import { TypeLoginSchema } from '../schemes'
import { authService } from '../services'

export function useLoginMutation() {
	const router = useRouter()
	const { setUser, refreshUser } = useUser()

	const { mutate: login, isPending: isLoadingLogin } = useMutation({
		mutationKey: ['login user'],
		mutationFn: ({
			values,
			recaptcha
		}: {
			values: TypeLoginSchema
			recaptcha: string
		}) => authService.login(values, recaptcha),
		onSuccess(data: any) {
			// Пытаемся взять пользователя из ответа, иначе — догружаем профиль
			const userFromResponse = (data?.user as IUser) || null

			const proceed = async () => {
				if (userFromResponse) {
					setUser(userFromResponse)
				} else {
					await refreshUser()
				}

				if (data?.message) {
					toastMessageHandler(data.message)
				} else {
					toast.success('Вхід успішний')
				}
				router.push('/dashboard/settings')
			}

			proceed().catch(err => console.error(err))
		},
		onError(error) {
			toastMessageHandler(error)
		}
	})
	return { login, isLoadingLogin }
}
