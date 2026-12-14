'use client';

import { MapIcon, MapPinIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { type TransitionStartFunction, useCallback, useMemo, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { toast } from 'sonner';

import type { PengaduanCreateInput } from '@/features/layanan/pengaduan/types';
import { FormDateField } from '@/shared/components/field/date';
import { FormTextField, TextField } from '@/shared/components/field/text';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { isInsideArea, LEMBATA_GEOJSON } from '@/shared/lib/turf';
import { LEMBATA_BOUNDS, LEMBATA_CENTER } from '../../../constants';

const MapPicker = dynamic(
	() => import('@/shared/components/map/map-picker').then((m) => m.MapPicker),
	{ ssr: false }
);

const getInsideLembata = (lat: number, lng: number, force = true) => {
	const isInLatitude =
		Math.abs(lat) >= LEMBATA_BOUNDS.minLat && Math.abs(lat) <= LEMBATA_BOUNDS.maxLat;
	const isInLongitude = lng >= LEMBATA_BOUNDS.minLng && lng <= LEMBATA_BOUNDS.maxLng;
	const isInside = isInsideArea(lat, lng);
	return {
		latitude: isInside
			? lat?.toString()
			: force
				? LEMBATA_CENTER.lat.toString()
				: isInLatitude
					? lat?.toString()
					: '',
		longitude: isInside
			? lng?.toString()
			: force
				? LEMBATA_CENTER.lng.toString()
				: isInLongitude
					? lng?.toString()
					: '',
		isInside
	};
};

export const StepLokasi = ({ startTransition }: { startTransition: TransitionStartFunction }) => {
	const {
		control,
		watch,
		setValue,
		trigger,
		formState: { errors }
	} = useFormContext<PengaduanCreateInput>();
	const [koordinat, setKoordinat] = useState<string>('');
	const [locationWarning, setLocationWarning] = useState<string | null>(null);

	const watchedLat = watch('latitude');
	const watchedLng = watch('longitude');

	const setLocationSafe = useCallback(
		(lat: number, lng: number, force = true) => {
			const { latitude, longitude, isInside } = getInsideLembata(lat, lng, force);
			setValue('latitude', latitude);
			setValue('longitude', longitude);

			if (!isInside) {
				const msg =
					'Lokasi terdeteksi di luar Kabupaten Lembata. Sistem menggunakan lokasi default (Pusat Kota).';
				setLocationWarning(msg);
				toast.warning(msg, { duration: 5000 });
			} else {
				setLocationWarning(null);
			}
			force && setKoordinat(`${latitude},${longitude}`);
			trigger(['latitude', 'longitude']);
		},
		[setValue, trigger]
	);

	const handleGetCurrentLocation = () =>
		startTransition(async () => {
			if (!navigator.geolocation) {
				toast.error('Browser Anda tidak mendukung Geolocation');
				return;
			}
			const myPromise = new Promise((resolve, reject) => {
				navigator.geolocation.getCurrentPosition(
					(position) => {
						const { latitude, longitude } = position.coords;
						setLocationSafe(latitude, longitude);
						resolve(position);
					},
					(error) => {
						switch (error.code) {
							case error.PERMISSION_DENIED:
								reject('Izin lokasi ditolak. Mohon aktifkan di pengaturan browser.');
								break;
							case error.POSITION_UNAVAILABLE:
								reject('Informasi lokasi tidak tersedia.');
								break;
							case error.TIMEOUT:
								reject('Waktu permintaan lokasi habis.');
								break;
							default:
								reject('Gagal mengambil lokasi.');
								break;
						}
					},
					{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
				);
			});

			toast.promise(myPromise, {
				loading: 'Mengambil lokasi...',
				success: () => 'Lokasi berhasil diambil',
				error: (err) => err as string
			});
			await myPromise;
		});

	const koordinatChangeHandler = (val: string) => {
		setKoordinat(val || '');
		if (val) {
			const parts = val.split(',').map((p) => p.trim());
			if (parts.length === 2) {
				const lat = Number.parseFloat(parts[0]);
				const lng = Number.parseFloat(parts[1]);
				if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
					setLocationSafe(lat, lng, false);
				}
			}
		}
	};

	const koordinatError = useMemo(() => {
		let error = '';
		if (errors.latitude?.message) error += `Latitude: ${errors.latitude.message} `;
		if (errors.longitude?.message && error) {
			error += `dan Longitude: ${errors.longitude.message}`;
		} else if (errors.longitude?.message) {
			error += `Longitude: ${errors.longitude.message}`;
		}

		return error;
	}, [errors.latitude?.message, errors.longitude?.message]);

	return (
		<div className='space-y-2 rounded-lg border p-4'>
			<h3 className='mb-4 text-lg font-bold'>Waktu & Lokasi Kejadian</h3>
			<div className='flex flex-wrap gap-4 *:min-w-full *:flex-1'>
				<FormDateField
					className='md:min-w-xs'
					control={control}
					description='Tanggal terjadinya pencemaran'
					fieldName='tanggalKejadian'
					label='Tanggal Kejadian'
					placeholder='Pilih tanggal'
					required
				/>
				<FormTextField
					className='md:min-w-16'
					control={control}
					description='Waktu terjadinya pencemaran'
					fieldName='waktuKejadian'
					label='Waktu Kejadian'
					placeholder='Pilih waktu'
					required
					type='time'
				/>
				<FormTextField
					className='md:min-w-md'
					control={control}
					description='Lokasi terjadinya pencemaran dan/atau kerusakan Lingkungan'
					fieldName='lokasi'
					label='Lokasi Kejadian (Nama Jalan/Area)'
					placeholder='Nama jalan/area kejadian'
					required
				/>
			</div>

			<div className='space-y-2 md:grid md:grid-cols-2 md:gap-4 md:space-y-0'>
				<div className='relative z-0 space-y-2'>
					<div className='items-center justify-between space-y-2 md:flex md:space-y-0'>
						<span className='text-sm font-bold'>Titik Koordinat (Peta)</span>
					</div>

					<div className='rounded-md border p-1'>
						<MapPicker
							geoJsonObject={LEMBATA_GEOJSON.features[0]}
							key='pilih lokasi'
							onChange={(pos) => {
								setLocationSafe(pos.lat, pos.lng);
							}}
							value={
								watchedLat && watchedLng ? { lat: Number(watchedLat), lng: Number(watchedLng) } : undefined
							}
						/>
					</div>

					{locationWarning && (
						<div className='rounded-md border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800'>
							{locationWarning}
						</div>
					)}
				</div>
				<div className='space-y-2'>
					<div className='flex flex-wrap gap-2 *:min-w-fit *:flex-1'>
						<Button onClick={handleGetCurrentLocation} size='sm' type='button' variant='outline'>
							<MapPinIcon className='mr-1 h-3 w-3' />
							Gunakan Lokasi Saya
						</Button>
						<Button
							nativeButton={false}
							render={
								<Link
									href={`https://www.google.com/maps/search/?api=1&query=${watchedLat},${watchedLng}`}
									target='_blank'
								/>
							}
							size='sm'
							type='button'
							variant='outline'
						>
							<MapIcon className='size-4' />
							Lihat di Google Maps
						</Button>
					</div>
					<TextField
						description='Tips: Anda dapat menyalin koordinat dari Google Maps lalu tempel di sini.'
						errorMessage={koordinatError}
						invalid={!!koordinatError}
						label='Input Koordinat Manual (Opsional)'
						onValueChange={koordinatChangeHandler}
						placeholder='Contoh: -3.319959, 114.594214'
						value={koordinat}
					/>
					<div className='flex w-full flex-wrap justify-between gap-4'>
						<FormTextField
							className='flex-1 md:min-w-20'
							control={control}
							description='Data ini terisi otomatis berdasarkan lokasi yang dipilih di peta.'
							fieldName='latitude'
							label='Latitude'
							placeholder='Latitude'
							readOnly
						/>
						<FormTextField
							className='flex-1 md:min-w-20'
							control={control}
							description='Data ini terisi otomatis berdasarkan lokasi yang dipilih di peta.'
							fieldName='longitude'
							label='Longitude'
							placeholder='Longitude'
							readOnly
						/>
					</div>
				</div>
			</div>
		</div>
	);
};
