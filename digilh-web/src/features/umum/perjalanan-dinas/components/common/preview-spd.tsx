'use client';

import { useEffect, useRef, useState } from 'react';

import { FooterSurat, PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { formatDate } from '@/shared/utils/date';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { detectJenisNip, formatNip } from '@/shared/utils/nip';
import { terbilang } from '@/shared/utils/number';
import type { PerjalananDinas } from '../../types';

interface PreviewSpdProps extends React.HTMLAttributes<HTMLDivElement> {
	data: PerjalananDinas;
	defaultKopSurat?: KopSurat | null;
	ref?: React.Ref<HTMLDivElement>;
}

export const PreviewSpd = (props: PreviewSpdProps) => {
	const { data, defaultKopSurat, ref, ...rest } = props;
	const {
		spdNoTemplate,
		maksudPd,
		maksudPdLanjutan,
		pelaksana = [],
		tempatBerangkat,
		tempatTujuan,
		jumlahHari,
		tanggalBerangkat,
		tanggalPulang,
		alatAngkut,
		tingkatPd,
		kodeRekening,
		spdNamaTtd,
		spdNipTtd,
		spdPangkatTtd,
		spdJabatanTtd,
		spdTempatTtd,
		spdTanggal,
		spdKopSurat,
		spdNoUrut
	} = data;

	const effectiveKopSurat = spdKopSurat || defaultKopSurat;
	const { formatPangkat } = usePangkatGolongan();

	const pelaksanaList = [...pelaksana].sort((a, b) => (a.nomorUrut ?? 0) - (b.nomorUrut ?? 0));
	const [utama, ...pengikut] = pelaksanaList;
	const refFooter = useRef<HTMLDivElement>(null);
	const [footerHeight, setFooterHeight] = useState(0);
	useEffect(() => {
		if (refFooter.current) {
			setFooterHeight(refFooter.current.clientHeight);
		}
	}, []);
	const nipUtama = formatNip(utama.nip);
	const jenisNip = detectJenisNip(utama.nip, false);
	const nipPrefix = jenisNip !== 'INVALID' ? jenisNip : nipUtama ? 'NIP' : '';
	return (
		<div ref={ref} {...rest}>
			<PreviewKopSurat data={effectiveKopSurat} />

			<div className='mt-1 flex justify-end leading-none'>
				<table>
					<tbody>
						<tr>
							<td>Lembar Ke</td>
							<td className='px-1'>:</td>
							<td className='min-w-[3cm]'></td>
						</tr>
						<tr>
							<td>Kode Nomor</td>
							<td className='px-1'>:</td>
							<td className='min-w-[3cm]'></td>
						</tr>
						<tr>
							<td>Nomor</td>
							<td className='px-1'>:</td>
							<td className='whitespace-pre'>
								{resolveNomorSuratPreview({
									template: spdNoTemplate,
									penomoranTemplate: data.spdPenomoran?.template,
									tanggal: spdTanggal,
									sifat: 'B',
									klasifikasiKode: data.spdKlasifikasi?.kode || data.klasifikasi?.kode,
									kode: data.spdPenomoran?.kode || data.penomoran?.kode,
									kodeSkpd: data.spdPenomoran?.kodeSkpd || data.penomoran?.kodeSkpd,
									noUrut: spdNoUrut,
									noPlaceholder: '... ...'
								}) || (spdNoUrut ? String(spdNoUrut) : '... ...')}
							</td>
						</tr>
					</tbody>
				</table>
			</div>

			<div className='pt-2 text-center uppercase underline'>SURAT PERJALANAN DINAS</div>
			<div className='pb-2 text-center'>(SPD)</div>

			<table className='table-print'>
				<tbody>
					<tr className='align-top'>
						<td className='w-fit p-1 text-center'>1</td>
						<td className='p-1' colSpan={2}>
							<div className='flex flex-wrap gap-x-1'>
								<span>Kepala SKPD /</span>
								<span>Plt. Kepala SKPD /</span>
								<span>Pkl. Kepala SKPD</span>
							</div>
						</td>
						<td className='min-w-1/2 p-1' colSpan={2}>
							{spdJabatanTtd || data.skpd?.nama || '-'}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='w-fit p-1 text-center'>2</td>
						<td className='p-1' colSpan={2}>
							<div>Nama Pelaksana Perjalanan Dinas {nipPrefix ? '/' : ''}</div>
							{nipPrefix ? <div>{nipPrefix}</div> : ''}
						</td>
						<td className='p-1' colSpan={2}>
							<div className='whitespace-nowrap'>
								{utama?.nama} {nipPrefix ? '/' : ''}
							</div>
							{nipUtama ? <div className='whitespace-nowrap'>{nipUtama}</div> : ''}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='w-fit p-1 text-center' rowSpan={3}>
							3
						</td>
						<td className='border-r-0 py-1 ps-1'>a.</td>
						<td className='border-l-0 p-1'>Pangkat dan Gol. Ruang</td>
						<td className='p-1' colSpan={2}>
							{formatPangkat(utama?.pangkatGolongan) || '-'}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 py-1 ps-1'>b.</td>
						<td className='border-l-0 p-1'>Jabatan</td>
						<td className='p-1' colSpan={2}>
							{utama?.jabatan}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 py-1 ps-1'>c.</td>
						<td className='border-l-0 p-1'>Tingkat Perjalanan Dinas</td>
						<td className='p-1' colSpan={2}>
							{tingkatPd}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='p-1 text-center'>4</td>
						<td className='p-1 whitespace-nowrap' colSpan={2}>
							Maksud Perjalanan Dinas
						</td>
						<td className='p-1 text-justify' colSpan={2}>
							{maksudPd}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='p-1 text-center'>5</td>
						<td className='p-1 whitespace-nowrap' colSpan={2}>
							Maksud Perjalanan Dinas Lanjutan
						</td>
						<td className='p-1' colSpan={2}>
							{maksudPdLanjutan || '-'}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='p-1 text-center'>6</td>
						<td className='p-1' colSpan={2}>
							Alat Angkut yang digunakan
						</td>
						<td className='p-1' colSpan={2}>
							{alatAngkut}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='p-1 text-center' rowSpan={2}>
							7
						</td>
						<td className='border-r-0 py-1 ps-1'>a.</td>
						<td className='border-l-0 p-1'>Tempat Kedudukan</td>
						<td className='p-1' colSpan={2}>
							{tempatBerangkat}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 py-1 ps-1'>b.</td>
						<td className='border-l-0 p-1'>Tempat tujuan</td>
						<td className='p-1' colSpan={2}>
							{tempatTujuan}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='p-1 text-center' rowSpan={3}>
							8
						</td>
						<td className='border-r-0 py-1 ps-1'>a.</td>
						<td className='border-l-0 p-1'>Lamanya Perjalanan Dinas</td>
						<td className='p-1' colSpan={2}>
							{jumlahHari} ({terbilang(jumlahHari)}) hari
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 py-1 ps-1'>b.</td>
						<td className='border-l-0 p-1'>Tanggal Berangkat</td>
						<td className='p-1' colSpan={2}>
							{formatDate(tanggalBerangkat, 'dd MMMM yyyy')}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 py-1 ps-1'>c.</td>
						<td className='border-l-0 p-1'>Tanggal Kembali</td>
						<td className='p-1' colSpan={2}>
							{formatDate(tanggalPulang, 'dd MMMM yyyy')}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='p-1 text-center' rowSpan={pengikut.length + 1}>
							9
						</td>
						<td className='p-1' colSpan={2}>
							Pengikut : Nama
						</td>
						<td className='p-1'>Tanggal Lahir</td>
						<td className='p-1'>Keterangan</td>
					</tr>
					{pengikut.length === 0 ? (
						<tr className='align-top'>
							<td className='p-1' colSpan={5}>
								-
							</td>
						</tr>
					) : (
						pengikut.map((p, i) => (
							<tr className='align-top' key={`pengikut-${p.id || i}`}>
								<td className='border-r-0 py-1 ps-1'>{i + 1}.</td>
								<td className='border-l-0 p-1 whitespace-nowrap'>{p.nama}</td>
								<td className='p-1'>{formatDate(p.tanggalLahir, 'dd MMMM yyyy')}</td>
								<td className='p-1'>{p.keterangan || '-'}</td>
							</tr>
						))
					)}

					<tr className='align-top'>
						<td className='p-1 text-center' rowSpan={3}>
							10
						</td>
						<td className='p-1' colSpan={4}>
							Pembebanan Anggaran Kegiatan
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 py-1 ps-1'>a.</td>
						<td className='border-l-0 p-1'>Instansi</td>
						<td className='p-1' colSpan={2}>
							{data.skpd?.nama || '-'}
						</td>
					</tr>
					<tr className='align-top'>
						<td className='border-r-0 py-1 ps-1'>b.</td>
						<td className='border-l-0 p-1'>Akun</td>
						<td className='p-1' colSpan={2}>
							{kodeRekening || '-'}
						</td>
					</tr>

					<tr className='align-top'>
						<td className='p-1 text-center'>11</td>
						<td className='p-1' colSpan={2}>
							Keterangan Lain-lain
						</td>
						<td className='p-1' colSpan={2}>
							-
						</td>
					</tr>
					<tr>
						<td className='border-0' colSpan={5}>
							<div className='mt-2 flex justify-end'>
								<div className='max-w-1/2 min-w-1/3 pr-5 text-center'>
									<table className='ml-auto text-left'>
										<tbody>
											<tr>
												<td>Dikeluarkan di</td>
												<td className='px-2'>:</td>
												<td>{spdTempatTtd || 'Lewoleba'}</td>
											</tr>
											<tr>
												<td>Pada Tanggal</td>
												<td className='px-2'>:</td>
												<td>{formatDate(spdTanggal, 'dd MMMM yyyy')}</td>
											</tr>
										</tbody>
									</table>
									<div className='pt-2 text-center whitespace-pre-wrap'>
										{spdJabatanTtd || 'Kepala Dinas'},
									</div>
									<div className='m-px h-[2cm]' />
									<div className='text-center'>
										<div className='leading-none font-bold uppercase underline'>{spdNamaTtd}</div>
										{spdPangkatTtd?.trim() && (
											<div className='leading-none'>{formatPangkat(spdPangkatTtd)}</div>
										)}
										{spdNipTtd?.trim() ? (
											<div className='leading-none'>{formatNip(spdNipTtd, 'NIP')}</div>
										) : null}
									</div>
								</div>
							</div>
						</td>
					</tr>
				</tbody>
				{effectiveKopSurat?.jenis === 2 && (
					<tfoot>
						<tr>
							<td colSpan={5} style={{ height: footerHeight }}>
								<FooterSurat
									className='bottom-0 min-w-full print:fixed'
									data={{ ...effectiveKopSurat }}
									ref={refFooter}
								/>
							</td>
						</tr>
					</tfoot>
				)}
			</table>
		</div>
	);
};
