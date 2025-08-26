import Link from 'next/link'

import { buttonVariants } from '@/shared/components/ui/Button'

export default function Home() {
	return (
		<div className='space-y-5 text-center'>
			<h1 className='text-4xl font-bold'>
				Ласкаво просимо на головну сторінку
			</h1>
			<p className='text-lg'>Це простий приклад сторінки Next.js.</p>
			<Link href='/auth/login' className={buttonVariants()}>
				Увійти
			</Link>
		</div>
	)
}
