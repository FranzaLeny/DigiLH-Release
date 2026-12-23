'use client';

import { Fragment, useEffect, useRef, useState } from 'react';

import { FooterSurat, PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { formatDate } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { detectJenisNip, formatNip } from '@/shared/utils/nip';
import type { PerjalananDinas } from '../../types';

interface PreviewSptProps extends React.HTMLAttributes<HTMLDivElement> {
	data: PerjalananDinas;
	defaultKopSurat?: KopSurat | null;
	ref?: React.Ref<HTMLDivElement>;
}

export const PreviewSpt = (props: PreviewSptProps) => {
	const { data, defaultKopSurat, ref, ...rest } = props;
	const {
		dasar = [],
		tujuan = [],
		pelaksana = [],
		namaTtd,
		nipTtd,
		pangkatTtd,
		tempatTtd,
		tanggal,
		jabatanTtd,
		noTemplate,
		kopSurat,
		noUrut
	} = data;

	const effectiveKopSurat = kopSurat || defaultKopSurat;

	const { formatPangkat } = usePangkatGolongan();

	const pelaksanaList = [...pelaksana].sort((a, b) => (a.nomorUrut ?? 0) - (b.nomorUrut ?? 0));
	const pelaksanaLength = pelaksanaList.length || 1;
	const dasarLength = dasar.length || 1;
	const tujuanLength = tujuan.length || 1;
	const refFooter = useRef<HTMLDivElement>(null);
	const [footerHeight, setFooterHeight] = useState(0);
	useEffect(() => {
		if (refFooter.current) {
			setFooterHeight(refFooter.current.clientHeight);
		}
	}, []);
	return (
		<div className='p-px' ref={ref} {...rest}>
			<PreviewKopSurat data={effectiveKopSurat} />

			<div className='pt-2 text-center leading-tight uppercase underline'>SURAT TUGAS (ST)</div>
			<div className='pb-4 text-center leading-none whitespace-pre'>
				Nomor :{' '}
				{resolveNomorSuratPreview({
					template: noTemplate,
					penomoranTemplate: data.penomoran?.template,
					tanggal,
					sifat: 'B',
					klasifikasiKode: data.klasifikasi?.kode,
					kode: data.penomoran?.kode,
					kodeSkpd: data.penomoran?.kodeSkpd,
					noUrut,
					noPlaceholder: '... ...'
				}) || (noUrut ? String(noUrut) : '... ...')}
			</div>

			<table className='w-full min-w-full'>
				<tbody>
					{dasar.map((item, index) => (
						<tr className='align-top' key={`dasar-${index}`}>
							{index === 0 && (
								<>
									<td className='w-fit' rowSpan={dasarLength}>
										Dasar
									</td>
									<td className='w-fit px-1' rowSpan={dasarLength}>
										:
									</td>
								</>
							)}
							<td className='w-fit px-1'>{index + 1}.</td>
							<td className='w-full text-justify' colSpan={3}>
								{item.dasar}
								{index + 1 === dasarLength ? '.' : ';'}
							</td>
						</tr>
					))}

					<tr className='text-center'>
						<td className='py-2 uppercase' colSpan={6}>
							MEMERINTAHKAN
						</td>
					</tr>

					{pelaksanaList.map((p, index) => (
						<Fragment key={`pelaksana-${p.id || index}`}>
							<tr className='align-top'>
								{index === 0 && (
									<>
										<td className='w-fit' rowSpan={pelaksanaLength * 4}>
											Kepada
										</td>
										<td className='w-fit px-2' rowSpan={pelaksanaLength * 4}>
											:
										</td>
									</>
								)}
								<td className='w-fit px-1' rowSpan={4}>
									{index + 1}.
								</td>
								<td className='w-fit'>Nama</td>
								<td className='w-fit px-2'>:</td>
								<td className='w-full'>{p.nama}</td>
							</tr>
							<tr className='align-top'>
								<td className='w-fit'>Pangkat/Gol</td>
								<td className='w-fit px-2'>:</td>
								<td className='w-full'>{formatPangkat(p.pangkatGolongan)}</td>
							</tr>
							<tr className='align-top'>
								<td className='w-fit'>{detectJenisNip(p.nip, false)}</td>
								<td className='w-fit px-2'>:</td>
								<td className='w-full'>{formatNip(p.nip) || '-'}</td>
							</tr>
							<tr className='align-top'>
								<td className='w-fit'>Jabatan</td>
								<td className='w-fit px-2'>:</td>
								<td className='w-full'>{p.jabatan}</td>
							</tr>
						</Fragment>
					))}

					{tujuan.map((item, index) => (
						<tr className='align-top' key={`tujuan-${index}`}>
							{index === 0 && (
								<>
									<td className='w-fit' rowSpan={tujuanLength}>
										Untuk
									</td>
									<td className='w-fit' rowSpan={tujuanLength}>
										:
									</td>
								</>
							)}
							<td className='w-fit'>{index + 1}.</td>
							<td className='w-full text-justify' colSpan={3}>
								{item.tujuan}
								{index + 1 === tujuanLength ? '.' : ';'}
							</td>
						</tr>
					))}
					<tr className='break-inside-avoid'>
						<td colSpan={6}>
							<div className='mt-2 flex justify-end px-5'>
								<div className='max-w-1/2 min-w-1/3 text-center'>
									<div>
										{tempatTtd}, {formatDate(tanggal, 'dd MMMM yyyy')}
									</div>
									<div className='mt-1 px-2 whitespace-pre-wrap'>{jabatanTtd || 'Kepala Dinas'},</div>
									<div className='m-px h-[2cm]' />
									<div className='px-2 leading-none font-bold whitespace-nowrap underline'>{namaTtd}</div>
									{pangkatTtd?.trim() && <div className='leading-none!'>{formatPangkat(pangkatTtd)}</div>}
									{nipTtd?.trim() && <div className='leading-none!'>{formatNip(nipTtd, 'NIP')}</div>}
								</div>
							</div>
						</td>
					</tr>
				</tbody>
				{effectiveKopSurat?.jenis === 2 ? (
					<tfoot>
						<tr>
							<td colSpan={6} style={{ height: footerHeight }}>
								<FooterSurat
									className='bottom-0 mt-1 min-w-full print:fixed'
									data={{ ...effectiveKopSurat }}
									ref={refFooter}
								/>
							</td>
						</tr>
					</tfoot>
				) : null}
			</table>
		</div>
	);
};
