'use client';

import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import type { PresensiLog } from '../../types';
import { LogDetailView } from './detail';
import { VerificationForm } from './verification';

type LogDetailModalProps = { data: PresensiLog; onClose: () => void };

export const LogDetailModal = ({ data, onClose }: LogDetailModalProps) => {
	return (
		<div className='relative max-h-[85vh] overflow-y-auto px-1 py-3'>
			<LogDetailView data={data} onClose={onClose} />

			{/* Form Aksi Verifikasi (Hanya jika status PENDING) */}
			{data.status === STATUS.PENDING && (
				<div className='mt-6 border-t pt-4'>
					<VerificationForm data={data} onClose={onClose} />
				</div>
			)}

			{/* Tombol Tutup Modal */}
			<div className='mt-4 flex justify-end gap-3 border-t pt-4'>
				<Button className='text-xs font-medium' onClick={onClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</div>
	);
};
