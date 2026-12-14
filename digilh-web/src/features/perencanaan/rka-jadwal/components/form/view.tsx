'use client';

import { CalendarIcon, CheckCircleIcon, ClockIcon, LayersIcon, TypeIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatFullDateTime } from '@/shared/utils/date';
import type { RkaJadwal } from '../../types';

type ViewFormProps = { data: RkaJadwal; onClose?: () => void };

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
					icon={CheckCircleIcon}
					isStatus
					label='Status Aktif'
					value={data.status}
				/>
				<ReadonlyField className='@md:min-w-0' icon={CalendarIcon} label='Tahun' value={data.tahun} />
				<ReadonlyField
					className='@md:min-w-0'
					icon={LayersIcon}
					label='Tipe'
					value={data.geserKhusus ? 'Pergeseran Khusus' : data.isPerubahan ? 'Perubahan' : 'Murni'}
				/>
				<ReadonlyField icon={TypeIcon} label='Nama Sub Tahap' value={data.namaSubTahap} />
				<ReadonlyField
					format={formatFullDateTime}
					icon={ClockIcon}
					label='Waktu Mulai'
					value={data.waktuMulai}
				/>
				<ReadonlyField
					format={formatFullDateTime}
					icon={ClockIcon}
					label='Waktu Selesai'
					value={data.waktuSelesai}
				/>
				<ReadonlyField icon={LayersIcon} label='Induk Tahapan' value={data.namaTahap} />
				<ReadonlyField
					icon={LayersIcon}
					label='Jadwal Penatausahaan'
					value={data.sipdJadwalPenatausahaan}
				/>

				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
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
