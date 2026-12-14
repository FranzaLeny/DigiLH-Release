'use client';

import { CalendarIcon, FingerprintIcon, TagIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatLongDate } from '@/shared/utils/date';
import type { SatuanPerencanaan } from '../../types';

type ViewFormProps = { data: SatuanPerencanaan; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data)
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;

	return (
		<>
			<div className='form-content'>
				<ReadonlyField icon={TagIcon} label='Nama Satuan' value={data.namaSatuan} />
				<ReadonlyField icon={FingerprintIcon} label='SIPD ID' value={data.sipdId || '-'} />
				<ReadonlyField
					icon={CalendarIcon}
					label='Tanggal Dibuat'
					value={data.createdAt ? formatLongDate(data.createdAt) : '-'}
				/>
			</div>
			<div className='form-actions'>
				<Button className='px-8' onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
