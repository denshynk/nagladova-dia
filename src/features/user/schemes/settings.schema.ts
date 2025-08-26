import { z } from 'zod'

export const SettingsSchema = z.object({
	name: z
		.string()
		.min(3, { message: 'Name must be at least 3 characters long' }),
	email: z.string().email({ message: 'Invalid email address' }),
	password: z.string().min(14, {
		message: 'Password must be at least 14 characters long'
	})
})

export type TypeSettingsSchema = z.infer<typeof SettingsSchema>
