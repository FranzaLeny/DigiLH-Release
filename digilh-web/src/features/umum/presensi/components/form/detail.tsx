'use client';

import { CalendarIcon, ClockIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatDate } from '@/shared/utils/date';
import { getVerificationLabel } from '../../service';
import type { PresensiLog } from '../../types';
import { LogMediaPreview } from '../common/log-media-preview';

type LogDetailViewProps = { data: PresensiLog; onClose?: () => void };

export const LogDetailView = ({ data, onClose }: LogDetailViewProps) => {
	const router = useRouter();

	const handleClose = () => {
		if (onClose) return onClose();
		return router.push('/umum/presensi/log');
	};

	return (
		<>
			<div className='form-content'>
				<LogMediaPreview data={data} />
				<ReadonlyField label='SKPD' value={data.pegawai?.namaSkpd} />
				<ReadonlyField label='Nama' value={data.pegawai?.nama} />
				<ReadonlyField label='NIP' value={data.pegawai?.nip} />
				<ReadonlyField label='Verifikasi' value={getVerificationLabel(data.status)} />
				<ReadonlyField
					className='@lg:min-w-[calc(1/3*100%-var(--spacing)*4)]'
					icon={CalendarIcon}
					label='Tanggal Presensi'
					value={data.tanggal ? formatDate(new Date(data.tanggal), 'EEEE, d MMMM yyyy') : '-'}
				/>

				<ReadonlyField
					className='@lg:min-w-[calc(1/5*100%-var(--spacing)*4)]'
					icon={ClockIcon}
					label='Waktu'
					value={formatDate(data.waktu, 'HH:mm:ss')}
				/>
				{data.waktuVerifikasi && (
					<ReadonlyField
						className='@lg:min-w-[calc(1/4*100%-var(--spacing)*4)]'
						icon={ClockIcon}
						label='Verifikasi'
						value={formatDate(data.waktuVerifikasi)}
					/>
				)}
				<ReadonlyField
					className='@lg:min-w-[calc(1/5*100%-var(--spacing)*4)]'
					icon={ClockIcon}
					label='Jenis'
					value={data.tipe}
				/>
			</div>
			<div className='form-actions mt-6 flex justify-end border-t pt-4'>
				<Button className='text-xs font-medium' onClick={handleClose} type='button' variant='outline'>
					Kembali
				</Button>
			</div>
		</>
	);
};
