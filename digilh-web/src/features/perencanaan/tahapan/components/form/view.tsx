'use client';

import { CheckCircleIcon, LayersIcon, TypeIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { Tahapan } from '../../types';

type ViewFormProps = { data: Tahapan; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data)
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='@md:min-w-0'
					icon={LayersIcon}
					label='Tipe Tahap'
					value={data.tipeTahap}
				/>
				<ReadonlyField
					className='@md:min-w-0'
					icon={CheckCircleIcon}
					isStatus
					label='Status Aktif'
					value={data.status}
				/>
				<ReadonlyField
					className='@md:min-w-0'
					icon={LayersIcon}
					label='Status Tahap'
					value={data.statusTahap}
				/>
				<ReadonlyField icon={TypeIcon} label='Nama Tahapan' value={data.namaTahap} />

				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
					className='min-w-full!'
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser}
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
