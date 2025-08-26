import Link from 'next/link'
import { type PropsWithChildren } from 'react'

import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle
} from '@/shared/components/ui'

interface RegisterWrapperProps {
	heading: string
	description?: string
	backButtonLabel?: string
	backButtonHref?: string
}

export function RegisterWrapper({
	children,
	heading,
	description,
	backButtonLabel,
	backButtonHref
}: PropsWithChildren<RegisterWrapperProps>) {
	return (
		<Card className='z-11 w-[800px]'>
			<CardHeader className='space-y-2'>
				<CardTitle>{heading}</CardTitle>
				{description && (
					<CardDescription>{description}</CardDescription>
				)}
			</CardHeader>
			<CardContent>{children}</CardContent>
			<CardFooter>
				{backButtonLabel && backButtonHref && (
					<Button variant='link' className='w-full font-normal'>
						<Link href={backButtonHref}> {backButtonLabel}</Link>
					</Button>
				)}
			</CardFooter>
		</Card>
	)
}
