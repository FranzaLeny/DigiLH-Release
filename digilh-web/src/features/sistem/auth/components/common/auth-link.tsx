'use client';
import { usePathname } from 'next/navigation';

import { Link } from '@/shared/components/ui/link';

export const AuthLink = () => {
	const pathname = usePathname();
	const isSignInPage = pathname === '/sign-in';
	return (
		<Link
			className='text-sm underline-offset-2 hover:underline'
			href={isSignInPage ? '/forget-password' : '/sign-in'}
			tabIndex={-1}
		>
			{isSignInPage ? 'Lupa kata sandi' : 'Kembali ke login'}
		</Link>
	);
};
