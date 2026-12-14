'use client';

import { ShieldAlertIcon } from 'lucide-react';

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
	const { user, refetch } = useSessionContext();

	const open = Boolean(user?.mustChangePassword);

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

				<UpdatePasswordForm
					embedded
					onSuccess={() => {
						void refetch({ query: { disableCookieCache: true } });
					}}
				/>
			</DialogContent>
		</Dialog>
	);
};
