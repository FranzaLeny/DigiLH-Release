'use client';

import { useQuery } from '@tanstack/react-query';
import { toDataURL } from 'qrcode';

import { PreviewKopSurat } from '@/features/umum/kop-surat/components/common/preview';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { APP_CONFIG } from '@/shared/config/app-config';
import { STATUS_LABEL } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';
import { formatDate, formatTime } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { QUERY_KEYS } from '../../constants';
import type { Pengaduan } from '../../types';
import { FotoBukti } from '../common/foto-bukti';

type DetailPengaduanProps = { data: Pengaduan; qrCodeUrl?: string };
const style = `
        @media print {
          @page {
            margin: 20mm;
            margin-bottom: 10mm;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          nav, header, footer, .print\\:hidden {
            display: none !important;
          }
        }
      `;

export const DetailPengaduan = (props: DetailPengaduanProps) => {
	const { data } = props;
	const { data: kopSuratDefault } = useGetKopSuratDetail({ id: 'default' });
	const status = STATUS_LABEL[data.status];
	const buktiKejadian = data.buktiKejadian?.split(',').filter(Boolean) || [];
	const buktiTindakan = data.buktiTindakan?.split(',').filter(Boolean) || [];

	const { data: grCode } = useQuery({
		queryKey: QUERY_KEYS.qrCode(`${data.id}${data.updatedBy}${data.createdBy}`),
		queryFn: async () => {
			const qr = await toDataURL(data.id).catch(() => null);
			const penerima = data.createdByUser ? qr : null;
			const pelapor = data.createdByUser ? null : qr;
			return { penerima, pelapor };
		}
	});

	return (
		<>
			<style>{style}</style>
			<div className='mx-auto max-w-[210mm] space-y-6 rounded-xl not-print:md:p-8'>
				<div className='print-content-color text-base leading-normal not-print:md:p-8'>
					{kopSuratDefault && <PreviewKopSurat data={kopSuratDefault} />}

					<div className='py-2 text-center'>
						<h1 className='text-base leading-tight font-bold tracking-wide uppercase'>
							FORMULIR PENGADUAN
							{APP_CONFIG.isEnvironmentalWeb && (
								<>
									<br />
									DUGAAN PENCEMARAN DAN/ATAU PERUSAKAN LINGKUNGAN HIDUP
									<br />
								</>
							)}
						</h1>
						<p className='mt-2 text-sm font-bold uppercase'>STATUS: {status}</p>
					</div>

					<div className='text-justify'>
						<p>
							Pada hari ini <span className='font-bold'>{formatDate(data.createdAt, 'EEEE')}</span> tanggal{' '}
							<span className='font-bold'>{formatDate(data.createdAt, 'd')}</span> bulan{' '}
							<span className='font-bold'>{formatDate(data.createdAt, 'MMMM')}</span> tahun{' '}
							<span className='font-bold'>{formatDate(data.createdAt, 'yyyy')}</span> pukul{' '}
							<span className='font-bold'>{formatTime(data.createdAt)}</span> WITA, di{' '}
							<span className='font-bold'>Lembata</span> yang bertanda tangan di bawah ini:
						</p>
					</div>

					<table className='mt-6 w-full min-w-full table-auto text-sm'>
						<tbody>
							<tr>
								<td className='w-6 align-top font-bold' rowSpan={4}>
									I.
								</td>
								<td className='font-bold' colSpan={4}>
									Identitas Pelapor :
								</td>
							</tr>
							<tr>
								<td className='w-6 align-top'>a.</td>
								<td className='w-30 align-top'>Nama</td>
								<td className='pr-1 align-top'>:</td>
								<td className='align-top'>{data.namaPelapor}</td>
							</tr>
							<tr>
								<td className='align-top'>b.</td>
								<td className='align-top'>Telp/WA/Email</td>
								<td className='align-top'>:</td>
								<td className='align-top'>
									{data.teleponPelapor} {data.noWaPelapor ? `/ ${data.noWaPelapor}` : ''}{' '}
									{data.emailPelapor ? `/ ${data.emailPelapor}` : ''}
								</td>
							</tr>
							<tr>
								<td className='align-top'>b.</td>
								<td className='align-top'>Alamat</td>
								<td className='align-top'>:</td>
								<td className='align-top'>
									{[
										data.alamatPelapor,
										data.desaPelapor,
										data.kecamatanPelapor ? `Kecamatan ${data.kecamatanPelapor}` : null,
										data.kabupatenPelapor ? `Kabupaten ${data.kabupatenPelapor}` : null,
										data.provinsiPelapor ? `Provinsi ${data.provinsiPelapor}` : null
									]
										.filter(Boolean)
										.join(', ')}
								</td>
							</tr>

							<tr>
								<td className='align-top font-bold' rowSpan={4}>
									II.
								</td>
								<td className='font-bold' colSpan={4}>
									Identitas Penerima Laporan :
								</td>
							</tr>
							<tr>
								<td className='align-top'>a.</td>
								<td className='align-top'>Nama</td>
								<td className='align-top'>:</td>
								<td
									className={cn('align-top', !data.namaPenerima && 'border-b border-dotted border-black')}
								>
									{data.namaPenerima}
								</td>
							</tr>
							<tr>
								<td className='align-top'>b.</td>
								<td className='align-top'>NIP/NIPPK</td>
								<td className='align-top'>:</td>
								<td className={cn('align-top', !data.nipPenerima && 'border-b border-dotted border-black')}>
									{data.nipPenerima}
								</td>
							</tr>

							<tr>
								<td className='align-top'>c.</td>
								<td className='align-top'>Jabatan</td>
								<td className='align-top'>:</td>
								<td
									className={cn('align-top', !data.jabatanPenerima && 'border-b border-dotted border-black')}
								>
									{data.jabatanPenerima}
								</td>
							</tr>

							<tr>
								<td className='align-top font-bold' rowSpan={5}>
									III.
								</td>
								<td className='font-bold' colSpan={4}>
									{APP_CONFIG.isEnvironmentalWeb
										? 'Perkiraan Sumber Pencemaran dan/atau Perusakan Lingkungan :'
										: 'Lokasi Permasalahan:'}
								</td>
							</tr>
							<tr>
								<td className='align-top'>a.</td>
								<td className='align-top'>{APP_CONFIG.isEnvironmentalWeb ? 'Sumber' : 'Lokasi'}</td>
								<td className='align-top'>:</td>
								<td className='align-top'>{data.sumberPencemaran || 'Tidak diketahui'}</td>
							</tr>
							<tr>
								<td className='align-top'>b.</td>
								<td className='align-top'>No Telp/WA</td>
								<td className='align-top'>:</td>
								<td className='align-top'>{data.teleponTerlapor || 'Tidak diketahui'}</td>
							</tr>
							<tr>
								<td className='align-top'>c.</td>
								<td className='align-top'>Jenis Kegiatan</td>
								<td className='align-top'>:</td>
								<td className='align-top'>{data.jenisKegiatan || 'Tidak diketahui'}</td>
							</tr>

							<tr>
								<td className='align-top'>d.</td>
								<td className='align-top'>Alamat</td>
								<td className='align-top'>:</td>
								<td className='align-top'>
									{[
										data.alamatTerlapor,
										data.desaPencemaran,
										data.kecamatanPencemaran ? `Kecamatan ${data.kecamatanPencemaran}` : null,
										data.kabupatenPencemaran ? `Kabupaten ${data.kabupatenPencemaran}` : null,
										data.provinsiPencemaran ? `Provinsi ${data.provinsiPencemaran}` : null
									]
										.filter(Boolean)
										.join(', ') || 'Tidak diketahui'}
								</td>
							</tr>

							<tr>
								<td className='w-6 align-top font-bold' rowSpan={2}>
									IV.
								</td>
								<td className='font-bold' colSpan={4}>
									{APP_CONFIG.isEnvironmentalWeb
										? 'Media Lingkungan yang Tercemar dan/atau Rusak :'
										: 'Jenis Permasalahan:'}
								</td>
							</tr>
							<tr>
								<td className='align-top whitespace-pre-wrap' colSpan={4}>
									{data.mediaLingkungan || 'Tidak diketahui'}
								</td>
							</tr>

							<tr>
								<td className='w-6 align-top font-bold' rowSpan={2}>
									V.
								</td>
								<td className='font-bold' colSpan={4}>
									Alat Bukti Yang Disampaikan:
								</td>
							</tr>
							<tr>
								<td className='align-top whitespace-pre-wrap' colSpan={4}>
									{data.buktiKejadian
										? `${data.buktiKejadian.split(',').length} Foto (Lihat Lampiran)`
										: 'Tidak ada bukti yang dilampirkan'}
								</td>
							</tr>

							<tr>
								<td className='w-6 align-top font-bold' rowSpan={2}>
									VI.
								</td>
								<td className='font-bold' colSpan={4}>
									Pernah Mengadukan Kasus Ini ke Instansi :
								</td>
							</tr>
							<tr>
								<td className='align-top whitespace-pre-wrap' colSpan={4}>
									{data.keteranganPengaduanSebelumnya || 'Belum pernah mengadukan'}
								</td>
							</tr>

							<tr>
								<td className='w-6 align-top font-bold' rowSpan={10}>
									VII.
								</td>
								<td className='font-bold' colSpan={4}>
									Uraian Singkat Masalah :
								</td>
							</tr>

							<tr className='font-medium'>
								<td className='align-top' rowSpan={3}>
									a.
								</td>
								<td className='align-top' colSpan={3}>
									{APP_CONFIG.isEnvironmentalWeb
										? 'Perkiraan Sumber Pencemaran dan/atau Perusakan Lingkungan :'
										: 'Lokasi Permasalahan:'}
								</td>
							</tr>
							<tr>
								<td colSpan={4}>{data.lokasi}</td>
							</tr>
							<tr>
								<td colSpan={4}>
									Koordinat: {data.latitude}, {data.longitude} (Lihat Lampiran)
								</td>
							</tr>

							<tr className='font-medium'>
								<td className='align-top' rowSpan={2}>
									b.
								</td>
								<td className='align-top' colSpan={3}>
									{APP_CONFIG.isEnvironmentalWeb
										? 'Waktu Kejadian Pencemaran dan/atau Perusakan Lingkungan :'
										: 'Waktu Kejadian:'}
								</td>
							</tr>
							<tr>
								<td colSpan={4}>
									Hari {new Date(data.tanggalKejadian).toLocaleString('id-ID', { weekday: 'long' })}, tanggal{' '}
									{new Date(data.tanggalKejadian).toLocaleString('id-ID', { dateStyle: 'long' })} pukul{' '}
									{data.waktuKejadian} WITA
								</td>
							</tr>

							<tr className='font-medium'>
								<td className='align-top' rowSpan={2}>
									c.
								</td>
								<td className='align-top' colSpan={3}>
									{APP_CONFIG.isEnvironmentalWeb
										? 'Dampak yang Ditimbulkan Akibat Pencemaran dan/atau Perusakan Lingkungan :'
										: 'Dampak yang Ditimbulkan:'}
								</td>
							</tr>
							<tr>
								<td colSpan={4}>{data.dampak}</td>
							</tr>

							<tr className='font-medium'>
								<td className='align-top' rowSpan={2}>
									d.
								</td>
								<td className='align-top' colSpan={3}>
									{APP_CONFIG.isEnvironmentalWeb
										? 'Hubungan antara pengadu dengan kasus pencemaran dan/atau kerusakan yang diadukan:'
										: 'Hubungan dengan Kasus:'}
								</td>
							</tr>
							<tr>
								<td colSpan={4}>{data.hubunganPelapor || '-'}</td>
							</tr>
							<tr>
								<td colSpan={5}>
									<table className='auto my-4 table min-w-full break-inside-avoid'>
										<tbody>
											<tr>
												<td className='w-1/2 text-center'>
													{data.namaPenerima && (
														<>
															<p>Penerima pengaduan,</p>
															{grCode?.penerima ? (
																<img alt='QR Code Validasi' className='mx-auto size-24' src={grCode.penerima} />
															) : (
																<div className='h-24' />
															)}
															<p>{data.namaPenerima || data.createdByUser?.name}</p>
															<p className={data.nipPenerima ? '' : 'invisible'}>
																{formatNip(data.nipPenerima, 'NIP')}
															</p>
														</>
													)}
												</td>
												<td className='w-1/2 text-center'>
													<p>Pengadu</p>
													{grCode?.pelapor ? (
														<img alt='QR Code Validasi' className='mx-auto size-24' src={grCode.pelapor} />
													) : (
														<div className='h-24' />
													)}
													<p>{data.namaPelapor}</p>
													{data.nipPenerima && <p className='invisible'>NIP</p>}
												</td>
											</tr>
										</tbody>
									</table>
								</td>
							</tr>
							<tr className='break-before-page'>
								<td colSpan={5}>
									<h3 className='mb-4 font-bold'> - Lampiran: Peta Lokasi</h3>
									<div className='h-75 w-full overflow-hidden rounded-lg border'>
										{Number.isFinite(Number(data.latitude)) && Number.isFinite(Number(data.longitude)) ? (
											<iframe
												allowFullScreen
												className='border-0'
												height='100%'
												loading='lazy'
												referrerPolicy='no-referrer-when-downgrade'
												src={`https://maps.google.com/maps?q=${Number(data.latitude)},${Number(data.longitude)}&z=15&output=embed`}
												title='Lokasi Kejadian'
												width='100%'
											/>
										) : null}
									</div>
								</td>
							</tr>
							{buktiKejadian.length > 0 && (
								<tr>
									<td colSpan={5}>
										<div className='break-inside-avoid py-8'>
											<h3 className='mb-4 font-bold'> - Lampiran: Foto Kejadian</h3>
											<div
												className={cn('grid gap-4', buktiKejadian.length > 1 ? 'grid-cols-2' : 'grid-cols-1')}
											>
												{buktiKejadian.map((src, index) => index <= 3 && <FotoBukti key={src} src={src} />)}
											</div>
										</div>
									</td>
								</tr>
							)}

							{buktiTindakan.length > 0 && (
								<tr>
									<td colSpan={5}>
										<div className='break-inside-avoid py-8'>
											<h3 className='mb-4 font-bold'> - Lampiran: Foto Tindakan</h3>
											<div
												className={cn('grid gap-4', buktiTindakan.length > 1 ? 'grid-cols-2' : 'grid-cols-1')}
											>
												{buktiTindakan.map((src, index) => index <= 3 && <FotoBukti key={src} src={src} />)}
											</div>
										</div>
									</td>
								</tr>
							)}
						</tbody>
						<tfoot>
							<tr>
								<td colSpan={5}>
									<div className='h-[10mm]'></div>
								</td>
							</tr>
						</tfoot>
					</table>
					<div className='hidden h-[10mm] w-full pt-[5mm] text-center text-[10pt] italic print:fixed print:bottom-0 print:left-0 print:block print:text-black/75'>
						Dilaporkan melalui laman pengaduan pada tanggal{' '}
						{new Date(data?.createdAt).toLocaleString('id-ID', { dateStyle: 'long' })}
					</div>
				</div>
			</div>
		</>
	);
};
