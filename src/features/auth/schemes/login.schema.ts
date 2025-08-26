import { z } from 'zod'

export const LoginShema = z.object({
	email: z.string().email({ message: 'Невалідна адреса електронної пошти' }),
	password: z.string().min(14, {
		message: 'Пароль має містити щонайменше 14 символів'
	})
})

export type TypeLoginSchema = z.infer<typeof LoginShema>
