'use client';

import { LockIcon } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import type { RincianLockState } from '../../types';

type LockStatusBannerProps = { lockState: RincianLockState };

export const LockStatusBanner = ({ lockState }: LockStatusBannerProps) => {
	if (!lockState.isLocked || !lockState.reasonMessage) return null;

	return (
		<Alert className='border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200'>
			<LockIcon className='size-4 text-amber-600 dark:text-amber-400' />
			<AlertTitle>Rincian Belanja Terkunci (Mode Baca Saja)</AlertTitle>
			<AlertDescription>
				{lockState.reasonMessage} Anda tetap dapat melihat detail rincian, namun aksi tambah, ubah, dan
				hapus dinonaktifkan.
			</AlertDescription>
		</Alert>
	);
};
