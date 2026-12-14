'use client';

import { CheckCircleIcon, CompassIcon, FileTextIcon, MapPinIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { LabTitikPantauDetail } from '../../types';

type ViewFormProps = { data: LabTitikPantauDetail; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data) {
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;
	}

	const koordinat = data.latitude && data.longitude ? `${data.latitude}, ${data.longitude}` : '-';

	return (
		<>
			<div className='form-content'>
				<ReadonlyField icon={MapPinIcon} label='Nama Lokasi / Titik Pantau' value={data.nama} />
				<ReadonlyField
					icon={FileTextIcon}
					label='Alamat / Deskripsi Lokasi'
					value={data.alamat || '-'}
				/>
				<ReadonlyField icon={CompassIcon} label='Koordinat GPS (Lat, Lng)' value={koordinat} />
				<ReadonlyField icon={CheckCircleIcon} isStatus label='Status' value={data.status} />
				<ReadonlyAuthorField createdAt={data.createdAt} updatedAt={data.updatedAt} />
			</div>
			<div className='form-actions'>
				<Button className='px-8' onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
