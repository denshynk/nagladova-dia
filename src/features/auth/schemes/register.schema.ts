import { z } from 'zod'

export const RegisterShema = z
	.object({
		name: z
			.string()
			.min(3, { message: "Ім'я має містити щонайменше 3 символи" }),
		tabelNumber: z.string(),
		department: z.string(),
		roles: z
			.array(z.string())
			.min(1, { message: 'Оберіть принаймні одну роль' }),
		email: z
			.string()
			.email({ message: 'Невалідна адреса електронної пошти' }),
		password: z.string().min(14, {
			message: 'Пароль має містити щонайменше 14 символів'
		}),
		confirmPassword: z.string().min(14, {
			message: 'Підтвердження паролю має містити щонайменше 14 символів'
		})
	})
	.refine(data => data.password === data.confirmPassword, {
		message: 'Паролі не збігаються',
		path: ['confirmPassword']
	})

export type TypeRegisterSchema = z.infer<typeof RegisterShema>
