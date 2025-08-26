export function GreyBg({ setCreateUserForm }: any) {
	return (
		<div
			onClick={() => {
				setCreateUserForm(false)
			}}
			className='absolute top-0 left-0 z-10 h-screen w-full bg-black opacity-50'
		></div>
	)
}
