'use client';

import type React from 'react';

import { PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import type { Pegawai } from '@/features/umum/pegawai/types';
import { cn } from '@/shared/utils/css';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { SIFAT_SURAT_OBJ } from '../../constants';
import type { SuratMasuk } from '../../types';

interface PreviewDisposisiProps extends React.HTMLAttributes<HTMLDivElement> {
	data: SuratMasuk;
	kopSurat?: KopSurat | null;
	penandatangan: (Partial<Pick<Pegawai, 'nama' | 'jabatan' | 'nip'>> & { lokasiTtd: string }) | null;
	qrCodeUrl?: string;
	printOrigin?: string;
	ref?: React.Ref<HTMLDivElement>;
}

const KEPALA_LIST = [
	'Sekretaris',
	'Kepala Bidang I',
	'Kepala Bidang II',
	'Kepala Bidang III',
	'Kepala Bidang IV'
];

export const PreviewDisposisi = ({
	data,
	kopSurat,
	penandatangan,
	qrCodeUrl,
	printOrigin,
	className,
	ref,
	...rest
}: PreviewDisposisiProps) => {
	const printedDate = formatLongDate(new Date());
	const penerimaText = `${data.namaPenerima}${data.nipPenerima ? ` (${formatNip(data.nipPenerima, 'NIP')})` : ''}`;

	return (
		<div className={cn('bg-white p-px text-black', className)} ref={ref} {...rest}>
			<PreviewKopSurat data={kopSurat} />

			<table className='table-print w-full border-collapse'>
				<thead>
					<tr>
						<th className='text-center font-bold uppercase' colSpan={2}>
							LEMBAR DISPOSISI
						</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td className='w-1/2 align-top'>
							<div className='grid grid-cols-[80px_10px_1fr]'>
								<span>Surat dari</span>
								<span>:</span>
								<span className='font-medium'>{data.pengirim}</span>
							</div>
							<div className='grid grid-cols-[80px_10px_1fr]'>
								<span>No. Surat</span>
								<span>:</span>
								<span className='font-medium'>{data.noSurat}</span>
							</div>
							<div className='grid grid-cols-[80px_10px_1fr]'>
								<span>Tgl. Surat</span>
								<span>:</span>
								<span>{formatLongDate(data.tanggalSurat)}</span>
							</div>
							<div className='grid grid-cols-[80px_10px_1fr]'>
								<span>Perihal</span>
								<span>:</span>
								<span>{data.perihal}</span>
							</div>
						</td>
						<td className='w-1/2 align-top'>
							<div className='grid grid-cols-[95px_10px_1fr]'>
								<span>Diterima Tgl.</span>
								<span>:</span>
								<span>{formatLongDate(data.tanggalTerima)}</span>
							</div>
							<div className='grid grid-cols-[95px_10px_1fr]'>
								<span>No. Agenda</span>
								<span>:</span>
								<span className='font-semibold'>{data.noUrut || '-'}</span>
							</div>
							<div className='grid grid-cols-[95px_10px_1fr]'>
								<span>Sifat</span>
								<span>:</span>
								<div className='flex flex-wrap gap-x-2'>{SIFAT_SURAT_OBJ[data.sifat]}</div>
							</div>
						</td>
					</tr>
					<tr>
						<td colSpan={2}>
							<div className='font-medium'>Diteruskan kepada Sdr.:</div>
							<div className='flex flex-wrap items-center justify-between gap-2'>
								{KEPALA_LIST.map((kepala) => (
									<span className='inline-flex items-center gap-1' key={kepala}>
										<span>☐</span>
										<span>{kepala}</span>
									</span>
								))}
							</div>
						</td>
					</tr>
					<tr>
						<td className='text-center font-medium uppercase' colSpan={2}>
							Isi Disposisi
						</td>
					</tr>
					<tr>
						<td>
							<div className='h-[3cm]' />
							<div>
								<div className=''>
									<div>{penandatangan?.lokasiTtd}, .......................</div>
									<div className='text-center font-semibold underline'>
										{penandatangan?.nama || '........................................'},
									</div>
									{penandatangan?.nip && <div className='text-center'>NIP {penandatangan?.nip}</div>}
								</div>
							</div>
						</td>
						<td>
							<div className='h-[3cm]' />
							<div className='text-center'>
								<div className=''>
									<div className='font-semibold underline'>
										{penandatangan?.lokasiTtd}, .......................
									</div>
									<div className='font-semibold underline'>
										{'........................................'},
									</div>
								</div>
							</div>
						</td>
					</tr>
				</tbody>
			</table>

			<div className='flex items-center justify-between gap-4'>
				<div className='*:text-xs'>
					<div> {data.namaSkpd}</div>
					<div>Diterima Oleh {penerimaText}</div>
					<p>
						Dicetak melalui {printOrigin || '-'} pada tanggal {printedDate}
					</p>
				</div>
				<div className='shrink-0'>
					{qrCodeUrl ? (
						<img alt='QR Code Verifikasi Disposisi' className='size-14' src={qrCodeUrl} />
					) : null}
				</div>
			</div>
		</div>
	);
};
