'use client';

import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { formatFullDateTime } from '@/shared/utils/date';
import { getStorageUrl } from '@/shared/utils/storage';
import { getVerificationLabel } from '../../service';
import type { PresensiAbsenDetail } from '../../types';
import { CalendarView } from './calendar-view';

type AbsenDetailProps = { data: PresensiAbsenDetail; onClose?: () => void };

export const AbsenDetail = ({ data, onClose }: AbsenDetailProps) => {
	const router = useRouter();

	const handleClose = () => {
		if (onClose) return onClose();
		return router.back();
	};

	const statusAbsen = data.status;
	const isProcessed =
		statusAbsen !== undefined &&
		statusAbsen !== null &&
		(String(statusAbsen) === '20' ||
			String(statusAbsen) === '-20' ||
			statusAbsen === STATUS.APPROVED ||
			statusAbsen === STATUS.REJECTED);

	const getTipeLabel = (tipe: string) => {
		switch (tipe) {
			case 'cuti':
				return 'Cuti';
			case 'sakit':
				return 'Sakit';
			case 'tugas':
				return 'Dinas / Tugas Luar';
			default:
				return tipe;
		}
	};

	return (
		<>
			<div className='grid grow grid-cols-1 gap-x-3 gap-y-2 overflow-auto px-3 py-2 md:grid-cols-[auto_minmax(0,1fr)] md:px-6'>
				<CalendarView
					className='bg-popover mx-auto h-fit rounded-md border shadow-md md:row-span-4'
					value={data.tanggal}
				/>

				<ReadonlyField className='min-w-72' label='Jenis Absen' value={getTipeLabel(data.tipe)} />
				<ReadonlyField className='min-w-72' label='Nama Pegawai' value={data.pegawai?.nama || '-'} />
				<ReadonlyField className='min-w-72' label='NIP Pegawai' value={data.pegawai?.nip || '-'} />
				<ReadonlyField
					className='min-w-40'
					label='Alasan / Keterangan'
					value={data.keterangan || '-'}
				/>
				<div className='flex flex-wrap gap-2 *:flex-1 md:col-span-2'>
					<ReadonlyField
						className='min-w-30'
						label='Jumlah Hari'
						value={`${data.tanggal?.length || 0} Hari`}
					/>
					<ReadonlyField
						className='@sm:min-w-30'
						label='Status Verifikasi'
						value={getVerificationLabel(data.status)}
					/>

					{isProcessed && (
						<>
							<ReadonlyField
								className='min-w-30'
								label='Nama Verifikator'
								value={data.updatedByUser?.name || 'Sistem / Admin'}
							/>
							<ReadonlyField
								className='min-w-30'
								label='Waktu Verifikasi'
								value={data.updatedAt ? formatFullDateTime(data.updatedAt) : '-'}
							/>
						</>
					)}

					{data.dokumenUrl && (
						<Link
							href={getStorageUrl(data.dokumenUrl)}
							prefetch={false}
							rel='noopener noreferrer'
							target='_blank'
						>
							Lihat Lampiran
						</Link>
					)}
				</div>
			</div>

			<div className='form-actions mt-6 flex justify-end gap-3 border-t pt-4'>
				<Button className='text-xs font-medium' onClick={handleClose} type='button' variant='outline'>
					Kembali
				</Button>
			</div>
		</>
	);
};
