import { type IUser } from '@/features/auth/types'

import { api } from '@/shared/api'

import { TypeSettingsSchema } from '../schemes'

export interface IUserCreatedByItem {
	id: string
	displayName: string
	name: string
	department: string
	tabelNumber: string
	role: string
	proles: string[]
	email: string
	roles: any[]
	isActive: boolean
	createdBy: string
	createdAt: string
}



class UserService {
	public async findProfile() {
		const response = await api.get<IUser>(`/users/profile`)

		return response
	}

	public async updateProfile(body: TypeSettingsSchema) {
		const response = await api.patch<IUser>(`/users/profile`, body)
	}

	public async getUsersCreatedBy() {
		const response = await api.get<IUserCreatedByItem[]>(
			`/users/users-created-by`
		)
		return response
	}

	public async updateUser(
		id: string,
		payload: { roleIds: string[]; isActive: boolean }
	) {
		// Предполагаемый эндпоинт обновления пользователя
		const response = await api.patch(`/users/${id}`, payload)
		return response
	}
}

export const userService = new UserService()
