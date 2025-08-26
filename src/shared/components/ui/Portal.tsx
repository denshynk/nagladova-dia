'use client'

import { ReactNode, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export function Portal({ children }: { children: ReactNode }) {
	const elRef = useRef<HTMLDivElement | null>(null)

	if (typeof document !== 'undefined' && !elRef.current) {
		elRef.current = document.createElement('div')
	}

	useEffect(() => {
		const el = elRef.current
		if (!el) return
		document.body.appendChild(el)
		return () => {
			document.body.removeChild(el)
		}
	}, [])

	if (!elRef.current) return null
	return createPortal(children, elRef.current)
}
