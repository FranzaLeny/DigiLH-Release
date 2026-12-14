'use client';

import { ClockIcon, MapPinIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { cn } from '@/shared/utils/css';
import { formatDate } from '@/shared/utils/date';
import type { PresensiPengaturan } from '../../types';

const MapView = dynamic(() => import('@/shared/components/map/map-view').then((m) => m.MapView), {
	ssr: false,
	loading: () => (
		<div className='bg-muted text-muted-foreground flex h-87.5 w-full animate-pulse items-center justify-center rounded-lg border text-xs'>
			Memuat Peta...
		</div>
	)
});

const HARI_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

type PengaturanDetailProps = { data: PresensiPengaturan; onClose?: () => void };

export const PengaturanDetail = ({ data, onClose }: PengaturanDetailProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	const namaSkpd = data.skpd?.nama || data.skpdId || 'Semua SKPD (Global)';
	const mapLat = Number.parseFloat(data.latitude || '-8.359505');
	const mapLng = Number.parseFloat(data.longitude || '123.459148');
	const mapRadius = Number(data.radius || 100);

	return (
		<>
			<div className='form-content' id='detail-pengaturan'>
				{/* Metadata & Jam Kerja Global (Flat Layout menggunakan min-w untuk menyusun grid secara otomatis) */}
				<ReadonlyField className='min-w-72' label='SKPD' value={namaSkpd} />
				<ReadonlyField className='min-w-72' isStatus label='Status Pengaturan' value={data.status} />
				<ReadonlyField
					className='min-w-72'
					description='Tanggal kapan pengaturan presensi ini mulai berlaku untuk pegawai di SKPD terkait.'
					label='Tanggal Mulai'
					value={data.tanggalMulai ? formatDate(new Date(data.tanggalMulai), 'yyyy-MM-dd') : '-'}
				/>
				{data.tanggalBerakhir && (
					<ReadonlyField
						className='min-w-72'
						label='Tanggal Berakhir'
						value={formatDate(new Date(data.tanggalBerakhir), 'yyyy-MM-dd')}
					/>
				)}

				<ReadonlyField
					className='min-w-30'
					description='Jam Masuk WITA'
					label='Masuk'
					value={data.jamMasuk.slice(0, 5)}
				/>
				<ReadonlyField
					className='min-w-30'
					description='Jam istirahat mulai WITA'
					label='Istirahat'
					value={data.jamIstirahatMulai?.slice(0, 5) || '-'}
				/>
				<ReadonlyField
					className='min-w-30'
					description='Jam istirahat selesai WITA'
					label='Istirahat Selesai'
					value={data.jamIstirahatSelesai?.slice(0, 5) || '-'}
				/>
				<ReadonlyField
					className='min-w-30'
					description='Jam Pulang WITA'
					label='Pulang'
					value={data.jamPulang.slice(0, 5)}
				/>

				{/* Section: Aturan Jadwal Harian Fleksibel */}
				<div className='bg-card min-w-full space-y-4 rounded-xl border p-4 shadow-2xs'>
					<div className='flex flex-wrap items-center justify-between gap-2 border-b pb-2'>
						<h4 className='text-foreground/70 flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase'>
							<ClockIcon className='text-primary size-4' />
							Jadwal Harian Fleksibel
						</h4>
					</div>

					<div className='max-w-full overflow-x-auto'>
						<table className='w-full border-collapse text-left text-xs'>
							<thead>
								<tr className='bg-muted/20 border-b text-center'>
									<th className='p-2 text-start'>Hari</th>
									<th className='p-2'>Libur?</th>
									<th className='p-2'>Masuk</th>
									<th className='p-2'>Istirahat</th>
									<th className='p-2'>Istirahat Selesai</th>
									<th className='p-2'>Pulang</th>
								</tr>
							</thead>
							<tbody className='divide-y'>
								{[1, 2, 3, 4, 5, 6, 0].map((dayIdx) => {
									const dayName = HARI_NAMES[dayIdx];
									const item = data.jadwalHarian?.find((j) => j.hari === dayIdx);
									const isWeekend = dayIdx === 0 || dayIdx === 6;
									const isLibur = item
										? item.isLibur === 1 || (typeof item.isLibur === 'boolean' && item.isLibur)
										: isWeekend;

									const jamMasuk = isLibur ? '-' : item?.jamMasuk?.slice(0, 5) || '-';
									const jamPulang = isLibur ? '-' : item?.jamPulang?.slice(0, 5) || '-';
									const istirahatMulai = isLibur ? '-' : item?.jamIstirahatMulai?.slice(0, 5) || '-';
									const istirahatSelesai = isLibur ? '-' : item?.jamIstirahatSelesai?.slice(0, 5) || '-';

									return (
										<tr className={cn(isLibur && 'bg-muted/10')} key={dayIdx}>
											<td className='p-2 font-medium lg:min-w-30'>{dayName}</td>
											<td className='p-2 text-center'>
												<span
													className={cn(
														'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
														isLibur
															? 'border-red-200 bg-red-50 text-red-700'
															: 'border-emerald-200 bg-emerald-50 text-emerald-700'
													)}
												>
													{isLibur ? 'Ya' : 'Tidak'}
												</span>
											</td>
											<td className='p-2 text-center font-medium text-slate-700'>{jamMasuk}</td>
											<td className='p-2 text-center font-medium text-slate-700'>{istirahatMulai}</td>
											<td className='p-2 text-center font-medium text-slate-700'>{istirahatSelesai}</td>
											<td className='p-2 text-center font-medium text-slate-700'>{jamPulang}</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</div>

				{/* Section: Peta Lokasi Kantor */}
				<div className='bg-card min-w-full space-y-4 rounded-xl border p-4 shadow-2xs'>
					<h4 className='text-foreground/70 mb-2 flex items-center gap-1.5 border-b pb-2 text-xs font-bold tracking-wider uppercase'>
						<MapPinIcon className='text-primary size-4' />
						Peta Lokasi Kantor (Pusat Geofence)
					</h4>
					<div className='flex w-full flex-wrap gap-3 *:flex-1'>
						<ReadonlyField className='min-w-40' label='Latitude' value={data.latitude} />
						<ReadonlyField className='min-w-40' label='Longitude' value={data.longitude} />
						<ReadonlyField
							className='min-w-40'
							description='Jarak radius (dalam meter) maksimal yang diperbolehkan bagi pegawai untuk absen.'
							format={(val: number) => new Intl.NumberFormat('id-ID').format(val)}
							formatCopy={(val: number) => String(val)}
							label='Radius (Meter)'
							value={data.radius}
						/>
					</div>
					<div className='overflow-hidden rounded-lg border p-1'>
						<MapView
							className='h-87.5'
							position={{ lat: mapLat, lng: mapLng }}
							radius={mapRadius}
							subtitle={`Radius Geofence: ${mapRadius} m`}
							title={namaSkpd}
						/>
					</div>
				</div>
			</div>

			{/* Actions Footer */}
			<div className='form-actions'>
				<Button onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
			</div>
		</>
	);
};
