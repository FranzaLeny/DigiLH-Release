'use client';

import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { getStorageUrl } from '@/shared/utils/storage';
import type { PresensiHariLiburDetail } from '../../types';
import { CalendarView } from './calendar-view';

type HariLiburDetailProps = { data: PresensiHariLiburDetail; onClose?: () => void };

export const HariLiburDetail = ({ data, onClose }: HariLiburDetailProps) => {
	const router = useRouter();

	const handleClose = () => {
		if (onClose) return onClose();
		return router.back();
	};

	const getTipeLabel = (tipe: string) => {
		switch (tipe) {
			case 'libur_nasional':
				return 'Libur Nasional';
			case 'cuti_bersama':
				return 'Cuti Bersama';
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

				<ReadonlyField className='min-w-72' label='Nama Hari Libur' value={data.nama || '-'} />
				<ReadonlyField className='min-w-72' label='Kategori / Tipe' value={getTipeLabel(data.tipe)} />
				<ReadonlyField className='min-w-40' label='Keterangan' value={data.keterangan || '-'} />

				<div className='flex flex-wrap gap-2 *:flex-1 md:col-span-2'>
					<ReadonlyField
						className='min-w-30'
						label='Jumlah Hari'
						value={`${data.tanggal?.length || 0} Hari`}
					/>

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
