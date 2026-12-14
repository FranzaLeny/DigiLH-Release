'use client';

import { CheckCircleIcon, FileTextIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatPangkat } from '@/shared/utils/format';
import type { PangkatGolongan } from '../../types';

type ViewFormProps = { onClose?: () => void; data: PangkatGolongan };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField className='min-w-2xs' icon={FileTextIcon} label='Kode' value={data?.kode} />
				<ReadonlyField
					className='min-w-2xs'
					icon={CheckCircleIcon}
					isStatus
					label='Status'
					value={data.status}
				/>
				<ReadonlyField
					format={formatPangkat}
					icon={FileTextIcon}
					label='Nama Pangkat Golongan'
					value={data}
				/>

				<ReadonlyField icon={FileTextIcon} label='Keterangan' value={data?.keterangan} />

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
