'use client';

import type React from 'react';

import { PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import type { Pegawai } from '@/features/umum/pegawai/types';
import { cn } from '@/shared/utils/css';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { SIFAT_SURAT } from '../../constants';
import type { SuratMasuk } from '../../types';

interface PreviewTandaTerimaProps extends React.HTMLAttributes<HTMLDivElement> {
	data: SuratMasuk;
	kopSurat?: KopSurat | null;
	penerimaOverride?: Pegawai | null;
	namaPengantar?: string;
	catatan?: string;
	ref?: React.Ref<HTMLDivElement>;
}

export const PreviewTandaTerima = ({
	data,
	kopSurat,
	penerimaOverride,
	namaPengantar,
	catatan,
	className,
	ref,
	...rest
}: PreviewTandaTerimaProps) => {
	const { formatPangkat } = usePangkatGolongan();

	const sifatLabel = SIFAT_SURAT.find((item) => item.value === data.sifat)?.label || data.sifat;
	const penerimaNama = penerimaOverride?.nama ?? data.namaPenerima;
	const penerimaNip = penerimaOverride ? penerimaOverride.nip : data.nipPenerima;
	const penerimaPangkat = penerimaOverride
		? penerimaOverride.pangkatGolongan
			? formatPangkat(penerimaOverride.pangkatGolongan)
			: penerimaOverride.kodePangkatGolongan
				? formatPangkat(penerimaOverride.kodePangkatGolongan)
				: ''
		: data.pangkatPenerima || '';

	const berkasPaket = [data.noBerkas, data.noPaket].filter(Boolean).join(' / ') || '-';

	return (
		<div className={cn('bg-white p-px text-black', className)} ref={ref} {...rest}>
			<PreviewKopSurat data={kopSurat} />

			<table className='table-print w-full border-collapse'>
				<thead>
					<tr>
						<th className='text-center font-bold uppercase' colSpan={4}>
							TANDA TERIMA SURAT MASUK
						</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td className='w-1/4 font-medium'>No. Agenda</td>
						<td className='w-1/4 font-semibold'>{data.noUrut || '-'}</td>
						<td className='w-1/4 font-medium'>Tgl. Terima</td>
						<td className='w-1/4'>{formatLongDate(data.tanggalTerima)}</td>
					</tr>
					<tr>
						<td className='font-medium'>Pengirim</td>
						<td colSpan={3}>{data.pengirim}</td>
					</tr>
					<tr>
						<td className='font-medium'>No. Surat</td>
						<td>{data.noSurat}</td>
						<td className='font-medium'>Tgl. Surat</td>
						<td>{formatLongDate(data.tanggalSurat)}</td>
					</tr>
					<tr>
						<td className='font-medium'>Sifat</td>
						<td>{sifatLabel}</td>
						<td className='font-medium'>No. Berkas / No. Paket</td>
						<td>{berkasPaket}</td>
					</tr>
					<tr>
						<td className='align-top font-medium'>Perihal</td>
						<td colSpan={3}>{data.perihal}</td>
					</tr>
					{catatan ? (
						<tr>
							<td className='align-top font-medium'>Catatan</td>
							<td colSpan={3}>{catatan}</td>
						</tr>
					) : null}
					<tr>
						<td className='w-1/2 text-center align-top' colSpan={2}>
							<div className='font-medium'>Yang Menyerahkan,</div>
							<div className='h-14' />
							{namaPengantar ? (
								<div className='font-semibold underline'>{namaPengantar}</div>
							) : (
								<div>( ........................................ )</div>
							)}
						</td>
						<td className='w-1/2 text-center align-top' colSpan={2}>
							<div className='font-medium'>Yang Menerima,</div>
							<div className='h-14' />
							<div className='font-semibold underline'>{penerimaNama || '-'}</div>
							{penerimaPangkat && <div>{penerimaPangkat}</div>}
							{penerimaNip && <div>{formatNip(penerimaNip, 'NIP')}</div>}
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	);
};
