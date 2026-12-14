'use client';

import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormTitikPantauField } from '@/features/layanan/lab-titik-pantau/components/common/field-titik-pantau';
import type { LabTitikPantauListItem } from '@/features/layanan/lab-titik-pantau/types';
import { FormDateField } from '@/shared/components/field/date';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { TabsContent } from '@/shared/components/ui/tabs';
import { KONDISI_CUACA_OPTIONS } from '../../../constants';
import type { InputCreateSchema } from '../../../schema';

type TabSamplingProps = {
	control: Control<InputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
	disabled?: boolean;
};

export const TabSampling = ({ control, setValue, disabled = false }: TabSamplingProps) => {
	const watchedTitikPantauId = useWatch({ control, name: 'titikPantauId' });
	const isTitikPantauSelected = !!watchedTitikPantauId;

	const handleTitikPantauSelect = (titik?: LabTitikPantauListItem | null) => {
		if (titik) {
			setValue('titikPantauId', titik.id, { shouldValidate: true, shouldDirty: true });
			setValue('namaLokasi', titik.nama, { shouldValidate: true, shouldDirty: true });
			setValue('alamatLokasi', titik.alamat, { shouldValidate: true, shouldDirty: true });
			setValue('latitude', titik.latitude ?? '', { shouldValidate: true, shouldDirty: true });
			setValue('longitude', titik.longitude ?? '', { shouldValidate: true, shouldDirty: true });
		} else {
			setValue('titikPantauId', undefined, { shouldValidate: true, shouldDirty: true });
		}
	};

	return (
		<TabsContent className='@container m-0 p-0' value='sampling'>
			<div className='form-content card'>
				<h4 className='text-foreground min-w-full text-sm font-bold'>
					1. Titik Pantau & Lokasi Pengambilan Sampel
				</h4>
				<p className='text-muted-foreground min-w-full text-xs'>
					Pilih titik pantau terdaftar untuk otomatis mengisi detail lokasi, atau isi data lokasi
					sampling secara manual.
				</p>

				{/* Field Titik Pantau (Combobox seperti field-pegawai) */}
				<FormTitikPantauField
					className='min-w-full'
					control={control}
					disabled={disabled}
					fieldName='titikPantauId'
					label='Pilih Titik Pantau Terdaftar (Opsional)'
					onValueChange={handleTitikPantauSelect}
					placeholder='Cari titik pantau berdasarkan nama / alamat...'
					showClear
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					description={
						isTitikPantauSelected
							? 'Otomatis diisi oleh Titik Pantau Terdaftar'
							: 'Dapat diisi manual atau pilih Titik Pantau di atas'
					}
					disabled={disabled}
					fieldName='namaLokasi'
					label='Nama Titik / Lokasi Sampling'
					placeholder='Contoh: Jembatan Barito Hulu / Outlet IPAL PT ABC'
					readOnly={isTitikPantauSelected}
					required
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					description={
						isTitikPantauSelected
							? 'Otomatis diisi oleh Titik Pantau Terdaftar'
							: 'Dapat diisi manual atau pilih Titik Pantau di atas'
					}
					disabled={disabled}
					fieldName='alamatLokasi'
					label='Alamat / Uraian Lokasi Sampling'
					placeholder='Kelurahan / Kecamatan / Uraian titik pengambilan sampel...'
					readOnly={isTitikPantauSelected}
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					description={
						isTitikPantauSelected
							? 'Otomatis diisi oleh Titik Pantau Terdaftar'
							: 'Dapat diisi manual atau pilih Titik Pantau di atas'
					}
					disabled={disabled}
					fieldName='latitude'
					label='Titik Koordinat Latitude'
					placeholder='Contoh: -3.319400'
					readOnly={isTitikPantauSelected}
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					description={
						isTitikPantauSelected
							? 'Otomatis diisi oleh Titik Pantau Terdaftar'
							: 'Dapat diisi manual atau pilih Titik Pantau di atas'
					}
					disabled={disabled}
					fieldName='longitude'
					label='Titik Koordinat Longitude'
					placeholder='Contoh: 114.590800'
					readOnly={isTitikPantauSelected}
				/>

				<h4 className='text-foreground min-w-full border-t pt-3 text-sm font-bold'>
					2. Waktu Sampling Lapangan & Kondisi Cuaca
				</h4>

				<FormDateField
					className='@lg:min-w-[calc(33.333%-var(--spacing)*4)]'
					control={control}
					disabled={disabled}
					fieldName='tanggalSampling'
					label='Tanggal Pengambilan Sampel (Sampling)'
					required
				/>

				<FormTextField
					className='@lg:min-w-[calc(33.333%-var(--spacing)*4)]'
					control={control}
					disabled={disabled}
					fieldName='suhuUdara'
					label='Suhu Udara Lapangan (°C)'
					placeholder='Contoh: 28.5'
				/>

				<FormSelectField
					className='@lg:min-w-[calc(33.333%-var(--spacing)*4)]'
					control={control}
					disabled={disabled}
					fieldName='kondisiCuaca'
					items={KONDISI_CUACA_OPTIONS}
					label='Kondisi Cuaca Lapangan'
				/>

				<h4 className='text-foreground min-w-full border-t pt-3 text-sm font-bold'>
					3. Identitas Contoh & Metode Pengujian LHU
				</h4>
				<p className='text-muted-foreground min-w-full text-xs'>
					Identitas fisik contoh dan metode yang digunakan untuk pengisian poin dokumen resmi LHU.
				</p>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					disabled={disabled}
					fieldName='jenisContoh'
					label='Jenis Contoh'
					placeholder='Contoh: Air Limbah / Air Bersih'
					required
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					disabled={disabled}
					fieldName='kondisiContoh'
					label='Kondisi Contoh'
					placeholder='Contoh: dikemas dalam Wadah Plastik'
					required
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					disabled={disabled}
					fieldName='metodeSampling'
					label='Metode Pengambilan Contoh'
					placeholder='Contoh: Sesaat (Grab Sampel)'
					required
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					disabled={disabled}
					fieldName='persyaratanKesesuaian'
					label='Persyaratan Kesesuaian'
					placeholder='Contoh: Sesuai / -'
				/>

				<FormTextField
					className='min-w-full'
					control={control}
					description='Kategori metode pengujian yang dicantumkan pada lembar LHU'
					disabled={disabled}
					fieldName='metodePengujian'
					label='Metode Pengujian'
					placeholder='SNI, USEPA, Photometer'
				/>
			</div>
		</TabsContent>
	);
};
