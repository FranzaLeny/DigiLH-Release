'use client';

import { CheckCircleIcon, HashIcon, ScaleIcon, TypeIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { KATEGORI_PENOMORAN_OPTIONS } from '@/features/umum/penomoran/constants';
import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { SuratKlasifikasi } from '../../types';

type ViewFormProps = { onClose?: () => void; data: SuratKlasifikasi };
export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField className='@md:min-w-0' icon={HashIcon} label='Kode' value={data.kode} />
				<ReadonlyField
					className='@md:min-w-0'
					icon={CheckCircleIcon}
					isStatus
					label='Status'
					value={data.status}
				/>
				<ReadonlyField icon={TypeIcon} label='Nama Klasifikasi' value={data.nama} />
				<ReadonlyField icon={ScaleIcon} label='Pertimbangan' value={data.pertimbangan} />
				<ReadonlyField
					className='@md:min-w-0'
					icon={CheckCircleIcon}
					label='Kategori'
					value={
						data.kategori?.length
							? data.kategori
									.map((k) => KATEGORI_PENOMORAN_OPTIONS.find((opt) => opt.value === k)?.label || k)
									.join(', ')
							: '-'
					}
				/>

				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser}
				/>
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
			</div>
		</>
	);
};
