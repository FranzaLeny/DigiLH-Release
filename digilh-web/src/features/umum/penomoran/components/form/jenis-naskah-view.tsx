'use client';

import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatDate } from '@/shared/utils/date';
import type { JenisNaskah } from '../../types';

type JenisNaskahViewFormProps = { onClose?: () => void; data: JenisNaskah };

export const JenisNaskahViewForm = ({ onClose, data }: JenisNaskahViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField label='Nama Jenis Naskah' value={data.nama} />
				<ReadonlyField label='Kode Jenis Naskah' value={data.kode || '-'} />
				<ReadonlyField label='Penomoran Terpusat' value={data.isTerpusat ? 'Terpusat' : 'Per SKPD'} />
				<ReadonlyField isStatus label='Status' value={data.status} />
				<ReadonlyField label='Deskripsi' value={data.deskripsi || '-'} />
				<ReadonlyField format={formatDate} label='Dibuat Pada' value={data.createdAt} />
				<ReadonlyField format={formatDate} label='Diperbarui Pada' value={data.updatedAt} />
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
			</div>
		</>
	);
};
