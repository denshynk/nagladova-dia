'use client';

import { useMutation } from '@tanstack/react-query';
import { log } from 'console';



import { api } from '@/shared/api';





export type UpdateUserInput = {
	id: string
	roleIds: string[]
	isActive: boolean
}

export function useUpdateUser() {
	return useMutation({
		mutationKey: ['user-update'],
        mutationFn: async ({ id, roleIds, isActive }: UpdateUserInput) => {
              console.log({ id, roleIds, isActive })
			const res = await api.post<unknown>(`/users/update/${id}`, {
				roleIds,
				isActive
            } as any)
          
			return res
		}
	})
}