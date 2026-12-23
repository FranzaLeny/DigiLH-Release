'use client';

import { ClockIcon, InfoIcon, LocateIcon, MapPinIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { FormNumberField } from '@/shared/components/field/number';
import { FormTextField } from '@/shared/components/field/text';
import { FormTimeField, FormTimePicker } from '@/shared/components/field/time';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { cn } from '@/shared/utils/css';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import { type InputPengaturanUpsertSchema, PresensiPengaturanUpsertSchema } from '../../schema';
import { createPresensiPengaturan, updatePresensiPengaturan } from '../../service';
import type { PresensiPengaturan } from '../../types';

const MapPicker = dynamic(
	() => import('@/shared/components/map/map-picker').then((m) => m.MapPicker),
	{
		ssr: false,
		loading: () => (
			<div className='bg-muted text-muted-foreground flex h-75 w-full animate-pulse items-center justify-center rounded-lg border text-xs'>
				Memuat Peta...
			</div>
		)
	}
);

const HARI_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

type PengaturanFormProps = {
	skpdId?: string;
	initialData?: PresensiPengaturan | null;
	namaSkpd?: string;
	onClose?: () => void;
};

export const PengaturanForm = ({ skpdId, initialData, namaSkpd, onClose }: PengaturanFormProps) => {
	const { back } = useRouter();
	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};
	const { invalidateQueries } = useReactQuery();

	const isActive = initialData?.status === STATUS.ACTIVE;

	const {
		control,
		handleSubmit,
		setValue,
		setError,
		watch,
		trigger,
		reset,
		formState: { isSubmitting, errors }
	} = useForm<InputPengaturanUpsertSchema>({
		resolver: zodResolver(PresensiPengaturanUpsertSchema),
		defaultValues: {
			skpdId: skpdId || initialData?.skpdId || null,
			tanggalMulai: initialData?.tanggalMulai || '',
			latitude: initialData?.latitude ? initialData.latitude : '-8.359505',
			longitude: initialData?.longitude ? initialData.longitude : '123.459148',
			radius: initialData?.radius ? Number(initialData.radius) : 100,
			jamIstirahatMulai: initialData?.jamIstirahatMulai
				? initialData.jamIstirahatMulai.slice(0, 5)
				: '00:00',
			jamIstirahatSelesai: initialData?.jamIstirahatSelesai
				? initialData.jamIstirahatSelesai.slice(0, 5)
				: '00:00',
			jamMasuk: initialData?.jamMasuk ? initialData.jamMasuk.slice(0, 5) : '08:00',
			jamPulang: initialData?.jamPulang ? initialData.jamPulang.slice(0, 5) : '16:00',
			jadwalHarian: Array.from({ length: 7 }, (_, i) => {
				const existing = initialData?.jadwalHarian?.find((j) => j.hari === i);
				if (existing) {
					return {
						hari: i,
						jamMasuk: existing.jamMasuk ? existing.jamMasuk.slice(0, 5) : '08:00',
						jamPulang: existing.jamPulang ? existing.jamPulang.slice(0, 5) : '16:00',
						jamIstirahatMulai: existing.jamIstirahatMulai
							? existing.jamIstirahatMulai.slice(0, 5)
							: '00:00',
						jamIstirahatSelesai: existing.jamIstirahatSelesai
							? existing.jamIstirahatSelesai.slice(0, 5)
							: '00:00',
						isLibur: existing.isLibur === 1 || (typeof existing.isLibur === 'boolean' && existing.isLibur)
					};
				}
				const isWeekend = i === 0 || i === 6;
				return {
					hari: i,
					jamMasuk: isWeekend ? '00:00' : '08:00',
					jamPulang: isWeekend ? '00:00' : '16:00',
					jamIstirahatMulai: isWeekend ? '00:00' : '12:00',
					jamIstirahatSelesai: isWeekend ? '00:00' : '13:00',
					isLibur: isWeekend
				};
			})
		}
	});

	const watchedLat = Number.parseFloat(watch('latitude') || '-8.359505');
	const watchedLng = Number.parseFloat(watch('longitude') || '123.459148');
	const watchedRadius = watch('radius') || 100;

	const [isLocating, setIsLocating] = useState(false);

	const handleGetCurrentLocation = () => {
		if (isActive) return;
		if (!navigator.geolocation) {
			toast.error('Geolokasi tidak didukung oleh browser Anda.');
			return;
		}

		setIsLocating(true);
		navigator.geolocation.getCurrentPosition(
			(position) => {
				const { latitude, longitude } = position.coords;
				setValue('latitude', String(latitude));
				setValue('longitude', String(longitude));
				trigger(['latitude', 'longitude']);
				toast.success('Berhasil mendapatkan lokasi saat ini.');
				setIsLocating(false);
			},
			(error) => {
				let message = 'Gagal mendapatkan lokasi saat ini.';
				if (error.code === error.PERMISSION_DENIED) {
					message = 'Izin lokasi ditolak. Harap izinkan akses lokasi pada browser Anda.';
				} else if (error.code === error.POSITION_UNAVAILABLE) {
					message = 'Informasi lokasi tidak tersedia.';
				} else if (error.code === error.TIMEOUT) {
					message = 'Waktu permintaan lokasi habis.';
				}
				toast.error(message);
				setIsLocating(false);
			},
			{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
		);
	};

	const handleMapChange = (pos: { lat: number; lng: number }) => {
		if (isActive) return;
		setValue('latitude', String(pos.lat));
		setValue('longitude', String(pos.lng));
		trigger(['latitude', 'longitude']);
	};

	const handleSyncWithGlobal = () => {
		const globalJamMasuk = watch('jamMasuk') || '08:00';
		const globalJamPulang = watch('jamPulang') || '16:00';
		const globalJamIstirahatMulai = watch('jamIstirahatMulai') || '12:00';
		const globalJamIstirahatSelesai = watch('jamIstirahatSelesai') || '13:00';

		for (let i = 0; i < 7; i++) {
			const isLibur = watch(`jadwalHarian.${i}.isLibur`);
			if (!isLibur) {
				setValue(`jadwalHarian.${i}.jamMasuk`, globalJamMasuk);
				setValue(`jadwalHarian.${i}.jamPulang`, globalJamPulang);
				setValue(`jadwalHarian.${i}.jamIstirahatMulai`, globalJamIstirahatMulai);
				setValue(`jadwalHarian.${i}.jamIstirahatSelesai`, globalJamIstirahatSelesai);
			}
		}
		trigger('jadwalHarian');
	};

	const onSubmit = async (formData: InputPengaturanUpsertSchema) => {
		const targetSkpdId = skpdId || formData.skpdId || initialData?.skpdId;
		if (!targetSkpdId) {
			toast.error('Gagal menyimpan', { description: 'SKPD harus dipilih.' });
			return;
		}

		const payload = {
			latitude: formData.latitude,
			longitude: formData.longitude,
			radius: formData.radius,
			tanggalMulai: formData.tanggalMulai,
			jamIstirahatMulai:
				formData.jamIstirahatMulai.length === 5
					? `${formData.jamIstirahatMulai}:00`
					: formData.jamIstirahatMulai,
			jamIstirahatSelesai:
				formData.jamIstirahatSelesai.length === 5
					? `${formData.jamIstirahatSelesai}:00`
					: formData.jamIstirahatSelesai,
			jamMasuk: formData.jamMasuk.length === 5 ? `${formData.jamMasuk}:00` : formData.jamMasuk,
			jamPulang: formData.jamPulang.length === 5 ? `${formData.jamPulang}:00` : formData.jamPulang,
			jadwalHarian: formData.jadwalHarian?.map((j) => ({
				hari: j.hari,
				jamMasuk: j.jamMasuk.length === 5 ? `${j.jamMasuk}:00` : j.jamMasuk,
				jamPulang: j.jamPulang.length === 5 ? `${j.jamPulang}:00` : j.jamPulang,
				jamIstirahatMulai:
					j.jamIstirahatMulai.length === 5 ? `${j.jamIstirahatMulai}:00` : j.jamIstirahatMulai,
				jamIstirahatSelesai:
					j.jamIstirahatSelesai.length === 5 ? `${j.jamIstirahatSelesai}:00` : j.jamIstirahatSelesai,
				isLibur: j.isLibur ? 1 : 0
			}))
		};

		const request = initialData?.id
			? updatePresensiPengaturan(initialData.id, payload)
			: createPresensiPengaturan({ ...payload, skpdId: targetSkpdId });

		await request
			.then(async () => {
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: initialData?.id });
				toast.success('Berhasil', { description: 'Pengaturan Geofence SKPD berhasil disimpan.' });
				handleClose();
			})
			.catch((e) => {
				const { description, fieldErrors } = getFieldErrors(e, Object.keys(formData));
				toast.error('Gagal menyimpan', { description });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof typeof formData, { message });
				});
			});
	};

	return (
		<>
			<form className='form-content' id='form-pengaturan' onSubmit={handleSubmit(onSubmit)}>
				<LoadingOverlay isLoading={isSubmitting}>Menyimpan Pengaturan...</LoadingOverlay>
				<FormSkpdField
					className='min-w-72'
					control={control}
					disabled={!!namaSkpd}
					fieldName='skpdId'
					label='SKPD'
					params={{ status: STATUS.ACTIVE }}
					placeholder='Pilih SKPD...'
					required
				/>
				<FormTextField
					className='min-w-72'
					control={control}
					description='Tanggal kapan pengaturan presensi ini mulai berlaku untuk pegawai di SKPD terkait.'
					disabled={isActive}
					fieldName='tanggalMulai'
					label='Tanggal Mulai'
					required
					type='date'
				/>

				<FormTimeField
					className='min-w-30'
					control={control}
					description='Jam Masuk WITA'
					fieldName='jamMasuk'
					label='Masuk'
					required
				/>
				<FormTimeField
					className='min-w-30'
					control={control}
					description='Jam istirahat mulai WITA'
					fieldName='jamIstirahatMulai'
					label='Istirahat'
					required
				/>
				<FormTimeField
					className='min-w-30'
					control={control}
					description='Jam istirahat selesai WITA'
					fieldName='jamIstirahatSelesai'
					label='Istirahat Selesai'
					required
				/>
				<FormTimeField
					className='min-w-30'
					control={control}
					description='Jam Pulang WITA'
					fieldName='jamPulang'
					label='Pulang'
					required
				/>

				<div className='bg-card min-w-full space-y-4 rounded-xl border p-4 shadow-2xs'>
					<div className='flex flex-wrap items-center justify-between gap-2 border-b pb-2'>
						<h4 className='text-foreground/70 flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase'>
							<ClockIcon className='text-primary size-4' />
							Jadwal Harian Fleksibel
						</h4>
						<Button
							disabled={isActive}
							onClick={handleSyncWithGlobal}
							size='xs'
							type='button'
							variant='outline-primary'
						>
							Samakan dengan Hari Biasa
						</Button>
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
									const isLibur = watch(`jadwalHarian.${dayIdx}.isLibur`);

									return (
										<tr className={cn(isLibur && 'bg-muted/10')} key={dayIdx}>
											<td className='p-2 font-medium'>{dayName}</td>
											<td className='p-2 text-center'>
												<div className='flex justify-center'>
													<Controller
														control={control}
														name={`jadwalHarian.${dayIdx}.isLibur`}
														render={({ field: { value, onChange, ...rest } }) => (
															<Checkbox
																checked={!!value}
																disabled={isActive}
																onCheckedChange={(checked) => {
																	onChange(checked);
																	if (checked) {
																		setValue(`jadwalHarian.${dayIdx}.jamMasuk`, '00:00');
																		setValue(`jadwalHarian.${dayIdx}.jamIstirahatMulai`, '00:00');
																		setValue(`jadwalHarian.${dayIdx}.jamIstirahatSelesai`, '00:00');
																		setValue(`jadwalHarian.${dayIdx}.jamPulang`, '00:00');
																	} else {
																		setValue(`jadwalHarian.${dayIdx}.jamMasuk`, watch('jamMasuk') || '08:00');
																		setValue(
																			`jadwalHarian.${dayIdx}.jamIstirahatMulai`,
																			watch('jamIstirahatMulai') || '12:00'
																		);
																		setValue(
																			`jadwalHarian.${dayIdx}.jamIstirahatSelesai`,
																			watch('jamIstirahatSelesai') || '13:00'
																		);
																		setValue(`jadwalHarian.${dayIdx}.jamPulang`, watch('jamPulang') || '16:00');
																	}
																	trigger(`jadwalHarian.${dayIdx}`);
																}}
																{...rest}
															/>
														)}
													/>
												</div>
											</td>
											<td className='p-2'>
												<FormTimePicker
													control={control}
													disabled={isLibur || isActive}
													fieldName={`jadwalHarian.${dayIdx}.jamMasuk`}
												/>
											</td>
											<td className='p-2'>
												<FormTimePicker
													control={control}
													disabled={isLibur || isActive}
													fieldName={`jadwalHarian.${dayIdx}.jamIstirahatMulai`}
												/>
											</td>
											<td className='p-2'>
												<FormTimePicker
													control={control}
													disabled={isLibur || isActive}
													fieldName={`jadwalHarian.${dayIdx}.jamIstirahatSelesai`}
												/>
											</td>
											<td className='p-2'>
												<FormTimePicker
													control={control}
													disabled={isLibur || isActive}
													fieldName={`jadwalHarian.${dayIdx}.jamPulang`}
												/>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
					{errors.jadwalHarian?.message && (
						<p className='text-destructive mt-2 text-xs font-semibold'>{errors.jadwalHarian.message}</p>
					)}
					{errors.jadwalHarian?.root?.message && (
						<p className='text-destructive mt-2 text-xs font-semibold'>
							{errors.jadwalHarian.root.message}
						</p>
					)}
				</div>

				<div className='bg-card min-w-full space-y-4 rounded-xl border p-4 shadow-2xs'>
					<h4 className='text-foreground/70 mb-2 flex items-center gap-1.5 border-b pb-2 text-xs font-bold tracking-wider uppercase'>
						<MapPinIcon className='text-primary size-4' />
						Peta Lokasi Kantor (Pusat Geofence)
					</h4>

					{isActive && (
						<div className='flex items-start gap-2.5 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-[10px] font-medium text-yellow-800'>
							<InfoIcon className='mt-0.5 size-3.5 flex-none text-yellow-600' />
							<span>
								Pengaturan ini sedang AKTIF. Koordinat lokasi geofence dikunci untuk menjaga validitas data
								presensi.
							</span>
						</div>
					)}
					<div className='flex w-full flex-wrap gap-3 *:flex-1'>
						<FormTextField
							className='min-w-40'
							control={control}
							disabled
							fieldName='latitude'
							label='Latitude'
						/>

						<FormTextField
							className='min-w-40'
							control={control}
							disabled
							fieldName='longitude'
							label='Longitude'
						/>
						<FormNumberField
							className='min-w-40'
							control={control}
							description='Jarak radius (dalam meter) maksimal yang diperbolehkan bagi pegawai untuk absen di dalam
						kantor. Radius ditunjukkan oleh lingkaran merah di peta.'
							disabled={isActive}
							fieldName='radius'
							label='Radius  (Meter)'
							max={2000}
							min={10}
							placeholder='Masukkan radius toleransi...'
							required
						/>
					</div>
					<div className='overflow-hidden rounded-lg border p-1'>
						<MapPicker
							className='h-75'
							disabled={isActive}
							onChange={handleMapChange}
							radius={watchedRadius}
							value={{ lat: watchedLat, lng: watchedLng }}
						/>
					</div>

					<div className='mt-2 flex items-center justify-between gap-2'>
						<div className='text-muted-foreground max-w-[70%] text-[10px] italic'>
							Klik pada peta atau seret pin merah untuk mengatur koordinat latitude and longitude kantor
							SKPD.
						</div>
						<Button
							className='border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary flex h-7 items-center gap-1 rounded-md border px-2.5 text-[10px] font-semibold'
							disabled={isLocating || isActive}
							onClick={handleGetCurrentLocation}
							size='sm'
							type='button'
							variant='outline'
						>
							<LocateIcon className='size-3' />
							{isLocating ? 'Mencari...' : 'Gunakan Lokasi Saat Ini'}
						</Button>
					</div>
				</div>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={isSubmitting} form='form-pengaturan' type='submit'>
					Simpan Pengaturan
				</Button>
			</div>
		</>
	);
};
