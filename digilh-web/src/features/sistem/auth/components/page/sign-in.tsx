'use client';

import { APP_VERSION, SITE_NAME } from '@/shared/config/app-config';
import { SignInForm } from '../form/sign-in';

export const SignInPage = () => {
	return (
		<>
			<div className='flex flex-col items-center gap-2 text-center'>
				<h1 className='bg-linear-to-r from-yellow-500 to-red-700 bg-clip-text text-2xl font-bold text-transparent'>
					{SITE_NAME}
				</h1>
				<p className='text-muted-foreground text-balance'>Gunakan akun {SITE_NAME}</p>
			</div>
			<SignInForm />
			{APP_VERSION && (
				<p className='text-muted-foreground text-center font-mono text-xs'>v{APP_VERSION}</p>
			)}
		</>
	);
};
