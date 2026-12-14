'use client';

import { SITE_NAME } from '@/shared/config/app-config';
import { ForgetPasswordForm } from '../form/forget-password';

export const ForgetPasswordPage = () => {
	return (
		<>
			<div className='flex flex-col items-center gap-2 text-center'>
				<h1 className='bg-linear-to-r from-yellow-500 to-red-700 bg-clip-text text-2xl font-bold text-transparent uppercase'>
					{SITE_NAME}
				</h1>
				<p className='text-muted-foreground text-balance'>Atur Ulang Kata Sandi Akun {SITE_NAME}</p>
			</div>
			<ForgetPasswordForm />
		</>
	);
};
