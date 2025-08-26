export type TypeSerchParams = {
	[key: string]:
		| string
		| number
		| undefined
		| boolean
		| Array<string | number | boolean | undefined>
	// Allow additional parameters
}
export interface RequestOptions extends RequestInit {
	headers?: Record<string, string>
	params?: TypeSerchParams
}

export type TypeFetchRequestConfig<Params = undefined> =
	Params extends undefined
		? { config?: RequestOptions }
		: { config?: RequestOptions; params: Params }
