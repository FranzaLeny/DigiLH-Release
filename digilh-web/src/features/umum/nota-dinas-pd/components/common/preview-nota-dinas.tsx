'use client';

import { Fragment, useEffect, useRef, useState } from 'react';

import { FooterSurat, PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { formatLongDate, formatRange } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import type { NotaDinasPdDetail } from '../../types';
import {
	formatKodeRekeningText,
	formatPembebananKegiatanText
} from '../../utils/format-pembebanan';

type PreviewNotaDinasProps = React.HTMLAttributes<HTMLDivElement> & {
	data: NotaDinasPdDetail;
	defaultKopSurat?: KopSurat | null;
	ref?: React.Ref<HTMLDivElement>;
};

export const PreviewNotaDinas = ({
	data,
	defaultKopSurat,
	ref,
	...rest
}: PreviewNotaDinasProps) => {
	const nomorSurat =
		resolveNomorSuratPreview({
			template: data.noTemplate,
			penomoranTemplate: data.penomoran?.template,
			tanggal: data.tanggal,
			sifat: 'B',
			klasifikasiKode: data.klasifikasi?.kode,
			kode: data.penomoran?.kode,
			kodeSkpd: data.penomoran?.kodeSkpd,
			noUrut: data.noUrut,
			noPlaceholder: '... ...'
		}) || (data.noUrut ? String(data.noUrut) : '... ...');

	const effectiveKop = data.kopSurat || defaultKopSurat;
	const refFooter = useRef<HTMLDivElement>(null);
	const [footerHeight, setFooterHeight] = useState(0);
	useEffect(() => {
		if (refFooter.current) {
			setFooterHeight(refFooter.current.clientHeight);
		}
	}, []);

	return (
		<div className='p-px' ref={ref} {...rest}>
			<PreviewKopSurat data={effectiveKop} />

			<div className='pt-2 text-center font-semibold uppercase underline'>NOTA DINAS</div>
			<div className='pb-4 text-center whitespace-pre'>Nomor : {nomorSurat}</div>

			<table className='w-full min-w-full border-collapse'>
				<tbody>
					{/* 1. Dasar */}
					{data.dasar.map((d, idx) => (
						<tr className='align-top' key={`dasar-${idx}`}>
							{idx === 0 ? (
								<>
									<td className='w-6' rowSpan={Math.max(data.dasar.length, 1)}>
										1.
									</td>
									<td className='w-44' rowSpan={Math.max(data.dasar.length, 1)}>
										Dasar
									</td>
									<td className='w-4 text-center' rowSpan={Math.max(data.dasar.length, 1)}>
										:
									</td>
								</>
							) : null}
							<td className='text-justify' colSpan={3}>
								{data.dasar.length > 1 ? `${idx + 1}) ` : ''}
								{d}
							</td>
						</tr>
					))}

					{/* 2. Latar Belakang */}
					<tr className='align-top'>
						<td className='pt-2' rowSpan={2}>
							2.
						</td>
						<td className='pt-2' rowSpan={2}>
							Latar Belakang
						</td>
						<td className='pt-2 text-center' rowSpan={2}>
							:
						</td>
						<td className='w-6 pt-2'>a.</td>
						<td className='pt-2 text-justify' colSpan={2}>
							{data.latarBelakangKinerja}
						</td>
					</tr>
					<tr className='align-top'>
						<td>b.</td>
						<td className='text-justify' colSpan={2}>
							{data.latarBelakangMasalah}
						</td>
					</tr>

					{/* 3. Pelaksana Perjalanan Dinas */}
					<tr className='align-top'>
						<td className='pt-2'>3.</td>
						<td className='pt-2'>Pelaksana Perjalanan Dinas</td>
						<td className='pt-2 text-center'>:</td>
						<td className='pt-2' colSpan={3}>
							<table className='w-full border-collapse'>
								<tbody>
									{data.pelaksana.map((p, idx) => (
										<Fragment key={p.id || idx}>
											<tr className='align-top'>
												{data.pelaksana.length > 1 ? (
													<td className='w-6' rowSpan={2}>
														{idx + 1}.
													</td>
												) : null}
												<td className='w-24'>a. Nama</td>
												<td className='w-4 text-center'>:</td>
												<td>{p.nama}</td>
											</tr>
											<tr className='align-top'>
												<td>b. Jabatan</td>
												<td className='text-center'>:</td>
												<td className='pb-1'>{p.jabatan}</td>
											</tr>
										</Fragment>
									))}
								</tbody>
							</table>
						</td>
					</tr>

					{/* 4. Waktu Pelaksanaan */}
					<tr className='align-top'>
						<td className='pt-2'>4.</td>
						<td className='pt-2'>Waktu Pelaksanaan Perjalanan Dinas</td>
						<td className='pt-2 text-center'>:</td>
						<td className='pt-2 text-justify' colSpan={3}>
							{formatRange({ startDate: data.tanggalBerangkat, endDate: data.tanggalPulang })} (
							{data.jumlahHari} hari)
						</td>
					</tr>

					{/* 5. Tempat Tujuan */}
					<tr className='align-top'>
						<td className='pt-2'>5.</td>
						<td className='pt-2'>Tempat Tujuan Pelaksanaan Dinas</td>
						<td className='pt-2 text-center'>:</td>
						<td className='pt-2 text-justify' colSpan={3}>
							{data.tempatTujuan}
						</td>
					</tr>

					{/* 6. Maksud Perjalanan Dinas */}
					<tr className='align-top'>
						<td className='pt-2'>6.</td>
						<td className='pt-2'>Maksud Perjalanan Dinas</td>
						<td className='pt-2 text-center'>:</td>
						<td className='pt-2 text-justify' colSpan={3}>
							{data.maksudPd}
						</td>
					</tr>

					{/* 7. Hasil yang akan dicapai */}
					{data.hasilDiharapkan.map((h, idx) => (
						<tr className='align-top' key={`hasil-${idx}`}>
							{idx === 0 ? (
								<>
									<td className='pt-2' rowSpan={Math.max(data.hasilDiharapkan.length, 1)}>
										7.
									</td>
									<td className='pt-2' rowSpan={Math.max(data.hasilDiharapkan.length, 1)}>
										Hasil yang akan dicapai
									</td>
									<td className='pt-2 text-center' rowSpan={Math.max(data.hasilDiharapkan.length, 1)}>
										:
									</td>
								</>
							) : null}
							<td className={idx === 0 ? 'pt-2 text-justify' : 'text-justify'} colSpan={3}>
								{data.hasilDiharapkan.length > 1 ? `${idx + 1}) ` : ''}
								{h}
							</td>
						</tr>
					))}

					{/* 8. Pembebanan Biaya */}
					<tr className='align-top'>
						<td className='pt-2' rowSpan={3}>
							8.
						</td>
						<td className='pt-2' rowSpan={3}>
							Pembebanan Biaya Perjalanan Dinas
						</td>
						<td className='pt-2 text-center' rowSpan={3}>
							:
						</td>
						<td className='w-6 pt-2'>1)</td>
						<td className='pt-2 text-justify' colSpan={2}>
							{formatPembebananKegiatanText(data)}
						</td>
					</tr>
					<tr className='align-top'>
						<td>2)</td>
						<td className='text-justify' colSpan={2}>
							{formatKodeRekeningText(data)}
						</td>
					</tr>
					<tr className='align-top'>
						<td>3)</td>
						<td className='text-justify' colSpan={2}>
							{data.pernyataanDana}
						</td>
					</tr>
					<tr className='break-inside-avoid'>
						<td colSpan={6}>
							<div className='mt-2 flex justify-end px-5'>
								<div className='w-1/2'>
									<div className='text-right'>
										{data.tempatTtd || 'Lewoleba'},{' '}
										{data.tanggal ? formatLongDate(data.tanggal) : '........................'}
									</div>
									<div className='mt-1 text-center font-medium uppercase'>
										{data.jabatanTtd || 'KEPALA SKPD'}
									</div>
									<div className='h-[2cm]' />
									<div className='text-center font-semibold underline'>{data.namaTtd}</div>
									<div className='text-center'>{data.nipTtd ? formatNip(data.nipTtd, 'NIP') : '-'}</div>
								</div>
							</div>
						</td>
					</tr>
				</tbody>
				{effectiveKop?.jenis === 2 ? (
					<tfoot>
						<tr>
							<td colSpan={6} style={{ height: footerHeight }}>
								<FooterSurat
									className='bottom-0 mt-1 min-w-full print:fixed'
									data={{ ...effectiveKop }}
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
