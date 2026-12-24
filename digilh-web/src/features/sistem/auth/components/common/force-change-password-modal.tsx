'use client';

import { ShieldAlertIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { useSessionContext } from '../../providers/session-provider';
import { UpdatePasswordForm } from '../form/update-password';

export const ForceChangePasswordModal = () => {
	const { refresh } = useRouter();
	const { session, user, refetch } = useSessionContext();
	const [isClosedAfterSuccess, setIsClosedAfterSuccess] = useState(false);

	const isImpersonating = Boolean(session?.impersonatedBy);
	const mustChangePassword = Boolean(user?.mustChangePassword) && !isImpersonating;

	useEffect(() => {
		if (!mustChangePassword) {
			setIsClosedAfterSuccess(false);
		}
	}, [mustChangePassword]);

	const open = mustChangePassword && !isClosedAfterSuccess;

	const handleSuccess = async () => {
		setIsClosedAfterSuccess(true);
		await refetch({ query: { disableCookieCache: true } });
		refresh();
	};

	return (
		<Dialog disablePointerDismissal onOpenChange={() => {}} open={open}>
			<DialogContent className='sm:max-w-md' showCloseButton={false}>
				<DialogHeader>
					<DialogTitle className='flex items-center gap-2'>
						<ShieldAlertIcon className='text-warning size-5' />
						Wajib Ubah Kata Sandi
					</DialogTitle>
					<DialogDescription>
						Anda masih menggunakan kata sandi default. Silakan ubah kata sandi Anda terlebih dahulu untuk
						melanjutkan.
					</DialogDescription>
				</DialogHeader>

				<UpdatePasswordForm embedded onSuccess={handleSuccess} />
			</DialogContent>
		</Dialog>
	);
};
