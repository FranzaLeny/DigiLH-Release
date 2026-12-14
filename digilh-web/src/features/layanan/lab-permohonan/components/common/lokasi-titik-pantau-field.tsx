'use client';

import { MapPinIcon } from 'lucide-react';
import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormTitikPantauField } from '@/features/layanan/lab-titik-pantau/components/common/field-titik-pantau';
import type { LabTitikPantauListItem } from '@/features/layanan/lab-titik-pantau/types';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import type { InputCreateSchema } from '../../schema';

type LokasiTitikPantauFieldProps = {
	control: Control<InputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
	disabled?: boolean;
};

export const LokasiTitikPantauField = ({
	control,
	setValue,
	disabled = false
}: LokasiTitikPantauFieldProps) => {
	const selectedTitikPantauId = useWatch({ control, name: 'titikPantauId' });

	const handleSelectTitikPantau = (found?: LabTitikPantauListItem | null) => {
		if (!found) return;
		setValue('namaLokasi', found.nama, { shouldValidate: true, shouldDirty: true });
		setValue('alamatLokasi', found.alamat || '', { shouldValidate: true, shouldDirty: true });
		setValue('latitude', found.latitude ? String(found.latitude) : null, {
			shouldValidate: true,
			shouldDirty: true
		});
		setValue('longitude', found.longitude ? String(found.longitude) : null, {
			shouldValidate: true,
			shouldDirty: true
		});
	};

	const handleClearTitikPantau = () => {
		setValue('titikPantauId', null, { shouldValidate: true, shouldDirty: true });
	};

	return (
		<>
			<div className='flex flex-wrap items-center justify-between gap-2'>
				<div className='flex items-center gap-2'>
					<MapPinIcon className='text-primary size-4' />
					<div>
						<h3 className='text-sm font-semibold'>
							Lokasi Pengambilan Sampel & Titik Pantau (Fleksibel)
						</h3>
						<p className='text-muted-foreground text-xs'>
							Pilih dari Master Titik Pantau untuk pengisian cepat, atau ketik manual untuk lokasi
							insidental / pihak ketiga.
						</p>
					</div>
				</div>
				{selectedTitikPantauId && !disabled && (
					<Button onClick={handleClearTitikPantau} size='xs' type='button' variant='outline'>
						Reset ke Input Manual
					</Button>
				)}
			</div>

			<FormTitikPantauField
				className='md:col-span-2'
				control={control}
				disabled={disabled}
				fieldName='titikPantauId'
				label='Ambil dari Master Titik Pantau (Opsional)'
				onValueChange={handleSelectTitikPantau}
				params={{ status: STATUS.ACTIVE }}
			/>

			<FormTextField
				className='md:col-span-2'
				control={control}
				disabled={disabled}
				fieldName='namaLokasi'
				label='Nama Lokasi / Titik Sampel'
				placeholder='Contoh: Outlet IPAL RSUD Lewoleba, Sungai Waikomo Hilir'
				required
			/>

			<FormTextareaField
				className='md:col-span-2'
				control={control}
				disabled={disabled}
				fieldName='alamatLokasi'
				label='Alamat / Deskripsi Detail Titik Lokasi'
				placeholder='Contoh: Jl. Trans Lembata KM 2, Belakang Bangsal Bedah'
				required
				rows={2}
			/>

			<FormTextField
				control={control}
				disabled={disabled}
				fieldName='latitude'
				label='Titik Koordinat Latitude'
				placeholder='Contoh: -8.371234'
			/>

			<FormTextField
				control={control}
				disabled={disabled}
				fieldName='longitude'
				label='Titik Koordinat Longitude'
				placeholder='Contoh: 123.582310'
			/>
		</>
	);
};
