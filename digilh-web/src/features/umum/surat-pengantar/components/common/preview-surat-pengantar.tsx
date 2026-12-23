'use client';

import { useEffect, useRef, useState } from 'react';

import { FooterSurat, PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { formatLongDate } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import type { SuratPengantar } from '../../types';

interface PreviewSuratPengantarProps extends React.HTMLAttributes<HTMLDivElement> {
	data: SuratPengantar;
	kopSurat?: KopSurat | null;
	ref?: React.Ref<HTMLDivElement>;
}

export const PreviewSuratPengantar = ({
	data,
	kopSurat,
	ref,
	...rest
}: PreviewSuratPengantarProps) => {
	const effectiveKop = kopSurat ?? data.kopSurat;
	const refFooter = useRef<HTMLDivElement>(null);
	const [footerHeight, setFooterHeight] = useState(0);

	useEffect(() => {
		if (refFooter.current) {
			setFooterHeight(refFooter.current.clientHeight);
		}
	}, []);

	const nomorSurat =
		resolveNomorSuratPreview({
			template: data.noTemplate,
			penomoranTemplate: data.penomoran?.template,
			tanggal: data.tanggal,
			sifat: data.sifat,
			klasifikasiKode: data.klasifikasi?.kode,
			kode: data.penomoran?.kode,
			kodeSkpd: data.penomoran?.kodeSkpd,
			noUrut: data.noUrut,
			noPlaceholder: '...'
		}) || (data.noUrut ? String(data.noUrut) : '....................');

	const sortedItems = [...(data.items ?? [])].sort((a, b) => a.nomorUrut - b.nomorUrut);
	const hasMultipleTujuan = data.tujuan.length > 1;
	const hasTembusan = Boolean(data.tembusan && data.tembusan.length > 0);

	return (
		<div ref={ref} {...rest}>
			<PreviewKopSurat data={effectiveKop} />

			<p className='mt-4 text-right'>
				{data.tempatTtd}, {formatLongDate(data.tanggal)}
			</p>

			<div className='mt-4'>
				<div>Kepada</div>
				{hasMultipleTujuan ? (
					<div className='flex gap-1'>
						<span className='shrink-0'>Yth.</span>
						<ol className='list-inside list-decimal'>
							{data.tujuan.map((t, idx) => (
								<li key={`tujuan-${idx}`}>{t}</li>
							))}
						</ol>
					</div>
				) : (
					<div>Yth. {data.tujuan[0] || '-'}</div>
				)}
				<div className='mt-1 flex gap-2 pl-8'>
					<span>di</span>
					<span>{data.tempatTujuan || 'Tempat'}</span>
				</div>
			</div>

			<div className='mt-6 text-center'>
				<div className='font-bold uppercase underline'>SURAT PENGANTAR</div>
				<div>NOMOR : {nomorSurat}</div>
			</div>

			<table className='table-print mt-5 border-collapse [&_td]:p-2 [&_th]:px-2 [&_th]:py-1.5'>
				<thead className='text-center'>
					<tr>
						<th className='w-10'>No.</th>
						<th>Naskah Dinas / Barang yang Dikirim</th>
						<th className='w-36'>Banyaknya</th>
						<th className='w-52'>Keterangan</th>
					</tr>
				</thead>
				<tbody className='align-top'>
					{sortedItems.map((item, idx) => (
						<tr key={item.id || `item-${idx}`}>
							<td className='text-center'>{item.nomorUrut}.</td>
							<td className='text-justify whitespace-pre-wrap'>{item.uraian}</td>
							<td className='text-center'>{item.banyaknya}</td>
							<td className='text-justify whitespace-pre-wrap'>{item.keterangan || '-'}</td>
						</tr>
					))}
				</tbody>
			</table>

			<div className='mt-8 grid break-inside-avoid grid-cols-2 gap-8'>
				<div>
					<div className='mb-1'>
						Diterima tanggal{' '}
						{data.tanggalTerima ? formatLongDate(data.tanggalTerima) : '................................'}
					</div>
					<div className='mt-2 font-medium'>Penerima,</div>
					<div>
						{data.jabatanPenerima
							? `${data.jabatanPenerima},`
							: '........................................'}
					</div>
					<div className='h-20' />
					<div className='font-bold underline'>
						{data.namaPenerima || '........................................'}
					</div>
					<div>
						{data.nipPenerima
							? formatNip(data.nipPenerima, 'NIP')
							: 'NIP. ................................'}
					</div>
					<div className='mt-2 text-sm'>
						No. Telepon : {data.kontakPenerima || '............................'}
					</div>
					{data.catatanTerima && <div className='mt-1 text-xs'>Catatan: {data.catatanTerima}</div>}
				</div>

				<div className='pl-8'>
					<div className='mb-1 opacity-0 select-none'>Tanggal</div>
					<div className='mt-2 font-medium'>Penandatangan,</div>
					<div className='whitespace-pre-wrap'>{data.jabatanTtd || 'Kepala Dinas'},</div>
					<div className='h-20' />
					<div className='font-bold underline'>{data.namaTtd}</div>
					{data.pangkatTtd && <div>{data.pangkatTtd}</div>}
					{data.nipTtd && <div>{formatNip(data.nipTtd, 'NIP')}</div>}
				</div>
			</div>

			{hasTembusan && (
				<div className='mt-8 break-inside-avoid'>
					<div>Tembusan:</div>
					<ol className='list-inside list-decimal'>
						{data.tembusan.map((t, idx) => (
							<li key={`tembusan-${idx}`}>{t}</li>
						))}
					</ol>
				</div>
			)}

			{effectiveKop?.jenis === 2 && (
				<div style={{ height: footerHeight }}>
					<FooterSurat
						className='bottom-0 mt-2 min-w-full print:fixed'
						data={{ ...effectiveKop }}
						ref={refFooter}
					/>
				</div>
			)}
		</div>
	);
};
