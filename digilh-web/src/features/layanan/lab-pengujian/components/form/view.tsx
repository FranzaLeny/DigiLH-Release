'use client';

import { ActivityIcon, CalendarIcon, FileTextIcon, MapPinIcon, UserCheckIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { STATUS } from '@/shared/constants/status';
import { formatDate } from '@/shared/utils/date';
import { getStatusMutuFromSkorPij } from '../../service';
import type { LabPengujianDetailData } from '../../types';
import { getGroupReportLabel } from '../../utils/group-parameter';
import { PijScoreCard } from '../common/pij-score-card';
import { StatusMutuBadge } from '../common/status-mutu-badge';

type ViewFormProps = { data: LabPengujianDetailData; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data) {
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;
	}

	const isRegistered = data.status >= STATUS.REGISTERED;
	const detailList =
		data.detail ||
		(data as unknown as { detailList?: LabPengujianDetailData['detail'] }).detailList ||
		[];

	const validDetails = detailList.filter(
		(d) => d.jenisRumus !== 'none' && d.rasioCiLij !== null && d.rasioCiLij !== undefined
	);
	const memenuhiCount = validDetails.filter((d) => Number(d.rasioCiLij) <= 1.0).length;
	const tidakMemenuhiCount = validDetails.filter((d) => Number(d.rasioCiLij) > 1.0).length;

	const displayNomor =
		data.nomor ?? (data.nomorUrut ? `LHU #${data.nomorUrut}` : 'Draft (Belum Diregister)');
	const computedStatusMutu = getStatusMutuFromSkorPij(data.skorPij);

	return (
		<section className='space-y-6'>
			{/* Scorecard */}
			<PijScoreCard
				memenuhiCount={memenuhiCount}
				skorPij={data.skorPij}
				statusMutu={computedStatusMutu}
				tidakMemenuhiCount={tidakMemenuhiCount}
				totalParameters={detailList.length}
			/>

			{/* Status Ringkas */}
			<div className='bg-muted/20 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3'>
				<div className='flex items-center gap-2'>
					<span className='text-xs font-semibold'>Status Registrasi LHU:</span>
					<Badge variant={isRegistered ? 'default' : 'secondary'}>
						{isRegistered ? 'Terdaftar (Resmi)' : 'Draft'}
					</Badge>
					{data.penomoran?.nama && (
						<span className='text-muted-foreground text-xs font-medium'>({data.penomoran.nama})</span>
					)}
				</div>
				<StatusMutuBadge showScore skorPij={data.skorPij} statusMutu={computedStatusMutu} />
			</div>

			{/* Info Lokasi & Waktu */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='flex items-center gap-2 text-sm font-semibold'>
						<MapPinIcon className='size-4 text-emerald-600' />
						Informasi Titik Sampling & Registrasi
					</CardTitle>
				</CardHeader>
				<CardContent className='grid grid-cols-1 gap-3 text-xs md:grid-cols-2'>
					<ReadonlyField icon={FileTextIcon} label='Nomor Dokumen LHU' value={displayNomor} />
					<ReadonlyField
						icon={CalendarIcon}
						label='Tanggal Register LHU'
						value={data.tanggal ? formatDate(data.tanggal, 'PPP') : '-'}
					/>
					<ReadonlyField
						label='Klasifikasi Surat'
						value={data.klasifikasi ? `${data.klasifikasi.kode} - ${data.klasifikasi.nama}` : '-'}
					/>
					<ReadonlyField
						label='Buku Agenda Penomoran'
						value={data.penomoran?.nama || 'Belum diregister'}
					/>
					<ReadonlyField
						icon={CalendarIcon}
						label='Tanggal Pengambilan Sampel'
						value={data.tanggalSampling ? formatDate(data.tanggalSampling, 'PPP') : '-'}
					/>
					<ReadonlyField
						label='Titik Pantau / Lokasi'
						value={data.namaLokasi || data.titikPantau?.nama || '-'}
					/>
					{data.alamatLokasi && (
						<ReadonlyField
							className='md:col-span-2'
							label='Alamat / Deskripsi Titik'
							value={data.alamatLokasi}
						/>
					)}
					{(data.latitude || data.longitude) && (
						<ReadonlyField
							label='Koordinat GPS'
							value={`Lat: ${data.latitude ?? '-'}, Long: ${data.longitude ?? '-'}`}
						/>
					)}
					<ReadonlyField
						label='Suhu Udara & Kondisi Cuaca'
						value={`${data.suhuUdara ? `${data.suhuUdara} °C` : '-'} / ${data.kondisiCuaca || '-'}`}
					/>
					<ReadonlyField label='Jenis Contoh' value={data.jenisContoh || '-'} />
					<ReadonlyField label='Kondisi Contoh' value={data.kondisiContoh || '-'} />
					<ReadonlyField label='Metode Pengambilan Contoh' value={data.metodeSampling || '-'} />
					<ReadonlyField label='Persyaratan Kesesuaian' value={data.persyaratanKesesuaian || '-'} />
					<ReadonlyField label='Metode Pengujian' value={data.metodePengujian || '-'} />
					<ReadonlyField label='Tempat Penandatanganan' value={data.tempatTtd || '-'} />
				</CardContent>
			</Card>

			{/* Parameter Table */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='flex items-center gap-2 text-sm font-semibold'>
						<ActivityIcon className='size-4 text-emerald-600' />
						Hasil Pengujian Parameter ({detailList.length} Parameter)
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='overflow-x-auto rounded-lg border'>
						<table className='w-full text-xs'>
							<thead className='bg-muted text-muted-foreground font-semibold'>
								<tr className='border-b'>
									<th className='w-10 p-2 text-center'>No</th>
									<th className='p-2 text-left'>Parameter & Metode</th>
									<th className='p-2 text-left'>Kelompok</th>
									<th className='p-2 text-center'>Satuan</th>
									<th className='p-2 text-left'>Petugas Penguji</th>
									<th className='p-2 text-center'>Baku Mutu (Lij)</th>
									<th className='p-2 text-center'>Hasil Uji (Ci)</th>
									<th className='p-2 text-center'>Rasio (Ci/Lij)</th>
									<th className='p-2 text-center'>Evaluasi</th>
								</tr>
							</thead>
							<tbody className='divide-y'>
								{detailList.map((item, idx) => {
									const isObs =
										item.jenisRumus === 'none' || item.rasioCiLij === null || item.rasioCiLij === undefined;
									const isMemenuhi = Number(item.rasioCiLij ?? 0) <= 1.0;

									return (
										<tr className='hover:bg-muted/10' key={item.id || idx}>
											<td className='p-2 text-center font-mono'>{idx + 1}</td>
											<td className='p-2 font-medium'>
												<span className='text-foreground block font-semibold'>{item.namaParameter}</span>
												<span className='text-muted-foreground block text-[10px]'>{item.metode}</span>
											</td>
											<td className='p-2'>
												<span className='bg-muted text-foreground/80 inline-block rounded px-2 py-0.5 text-[10px] font-medium'>
													{getGroupReportLabel(item.kelompokParameter || '')}
												</span>
											</td>
											<td className='p-2 text-center font-mono'>{item.satuan}</td>
											<td className='p-2'>
												<span className='text-foreground block font-medium'>{item.petugasPengujiNama}</span>
												<span className='text-muted-foreground block text-[10px]'>
													{item.petugasPengujiJabatan}
												</span>
											</td>
											<td className='p-2 text-center font-mono'>{item.bakuMutu || '-'}</td>
											<td className='p-2 text-center font-mono font-semibold'>{item.hasil || '-'}</td>
											<td className='p-2 text-center font-mono'>
												{isObs ? (
													<span className='text-muted-foreground'>-</span>
												) : (
													<span>
														{item.rasioCiLijBaru !== null && item.rasioCiLijBaru !== undefined
															? Number(item.rasioCiLijBaru).toFixed(4)
															: item.rasioCiLij}
													</span>
												)}
											</td>
											<td className='p-2 text-center'>
												{isObs ? (
													<span className='bg-muted text-muted-foreground inline-block rounded px-2 py-0.5 text-[10px] font-medium'>
														-
													</span>
												) : (
													<span
														className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${
															isMemenuhi
																? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
																: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
														}`}
													>
														{isMemenuhi ? 'Memenuhi' : 'Melampaui'}
													</span>
												)}
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>

			{/* Aparatur Penandatangan */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='flex items-center gap-2 text-sm font-semibold'>
						<UserCheckIcon className='size-4 text-emerald-600' />
						Aparatur Penandatangan Dokumen
					</CardTitle>
				</CardHeader>
				<CardContent className='grid grid-cols-1 gap-3 text-xs md:grid-cols-2'>
					<div className='bg-muted/20 space-y-1 rounded border p-3'>
						<span className='text-muted-foreground block text-[10px] font-semibold'>
							Penandatangan 1 (Kepala UPTD Lab)
						</span>
						<p className='font-semibold'>{data.penandatangan1Nama || '-'}</p>
						<p className='text-muted-foreground'>
							{data.penandatangan1Nip ? `NIP: ${data.penandatangan1Nip}` : ''}
						</p>
						<p className='text-muted-foreground text-[11px]'>{data.penandatangan1Jabatan || '-'}</p>
						{data.penandatangan1Pangkat && (
							<p className='text-muted-foreground text-[10px]'>Pangkat: {data.penandatangan1Pangkat}</p>
						)}
					</div>
					<div className='bg-muted/20 space-y-1 rounded border p-3'>
						<span className='text-muted-foreground block text-[10px] font-semibold'>
							Penandatangan 2 (Kepala Dinas Lingkungan Hidup)
						</span>
						<p className='font-semibold'>{data.penandatangan2Nama || '-'}</p>
						<p className='text-muted-foreground'>
							{data.penandatangan2Nip ? `NIP: ${data.penandatangan2Nip}` : ''}
						</p>
						<p className='text-muted-foreground text-[11px]'>{data.penandatangan2Jabatan || '-'}</p>
						{data.penandatangan2Pangkat && (
							<p className='text-muted-foreground text-[10px]'>Pangkat: {data.penandatangan2Pangkat}</p>
						)}
					</div>
				</CardContent>
			</Card>

			{/* Kesimpulan & Catatan Lapangan */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='text-sm font-semibold'>Kesimpulan Analisis & Catatan Lapangan</CardTitle>
				</CardHeader>
				<CardContent className='space-y-3 text-xs'>
					<div>
						<span className='text-muted-foreground block text-[11px] font-semibold'>
							Kesimpulan Kualitas Air:
						</span>
						<p className='bg-muted/30 mt-1 rounded p-2.5 leading-relaxed font-medium'>
							{data.kesimpulan}
						</p>
					</div>
					{data.catatanLapangan && (
						<div>
							<span className='text-muted-foreground block text-[11px] font-semibold'>
								Catatan Lapangan:
							</span>
							<p className='text-muted-foreground bg-muted/20 mt-1 rounded p-2.5 leading-relaxed italic'>
								{data.catatanLapangan}
							</p>
						</div>
					)}
				</CardContent>
			</Card>

			<div className='flex justify-end'>
				<Button className='px-8' onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</section>
	);
};
