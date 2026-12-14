'use client';

import { BoxIcon, CheckCircleIcon, HashIcon, TypeIcon, UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { Skpd } from '../../types';

type ViewFormProps = { onClose?: () => void; data: Skpd };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={TypeIcon}
					label='Singkatan SKPD'
					value={data?.singkatan}
				/>
				<ReadonlyField
					className='@md:min-w-3xs'
					icon={CheckCircleIcon}
					isStatus
					label='Status SKPD'
					value={data.status}
				/>
				<ReadonlyField className='@md:min-w-3xs' icon={HashIcon} label='Kode SKPD' value={data?.kode} />
				<ReadonlyField icon={UserIcon} label='Nama SKPD' value={data?.nama} />
				<ReadonlyField icon={BoxIcon} label='Kode SKPD Induk' value={data.skpd?.kode} />
				<ReadonlyField icon={BoxIcon} label='Nama SKPD Induk' value={data.skpd?.nama} />
				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser}
				/>
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} variant='destructive'>
					Kembali
				</Button>
			</div>
		</>
	);
};
