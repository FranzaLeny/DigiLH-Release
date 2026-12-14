'use client';

import { useFormContext } from 'react-hook-form';

import type { PengaduanCreateInput } from '@/features/layanan/pengaduan/types';
import { FormPhoneField } from '@/shared/components/field/phone';
import { FormTextField } from '@/shared/components/field/text';

export const StepSumber = () => {
	const { control } = useFormContext<PengaduanCreateInput>();

	return (
		<div className='fade-in slide-in-from-right-4 animate-in space-y-2 duration-300'>
			<h3 className='text-muted-foreground font-bold'>Perkiraan Sumber Permasalahan</h3>
			<div className='flex flex-wrap gap-4 *:min-w-full *:flex-1 *:md:min-w-sm'>
				<FormTextField
					control={control}
					description='Bisa diisi dengan alamat lengkap atau nama lokasi usaha/kegiatan jika diketahui'
					fieldName='alamatTerlapor'
					label='Alamat Lokasi Usaha/Kegiatan'
					placeholder='Alamat Usaha/Kegiatan'
				/>
				<FormTextField
					control={control}
					description='Bisa diisi dengan nama provinsi jika diketahui'
					fieldName='provinsiPencemaran'
					label='Provinsi Usaha/Kegiatan'
					placeholder='Provinsi'
				/>
				<FormTextField
					control={control}
					description='Bisa diisi dengan nama kabupaten/kota jika diketahui'
					fieldName='kabupatenPencemaran'
					label='Kabupaten/Kota Usaha/Kegiatan'
					placeholder='Kabupaten/Kota'
				/>
				<FormTextField
					control={control}
					description='Bisa diisi dengan nama kecamatan jika diketahui'
					fieldName='kecamatanPencemaran'
					label='Kecamatan Usaha/Kegiatan'
					placeholder='Kecamatan'
				/>
				<FormTextField
					control={control}
					description='Bisa diisi dengan nama desa atau kelurahan jika diketahui'
					fieldName='desaPencemaran'
					label='Desa/Kelurahan Usaha/Kegiatan'
					placeholder='Desa/Kelurahan'
				/>

				<FormTextField
					control={control}
					description='Seperti Industri atau Rumah Tangga, Proyek, dll'
					fieldName='jenisKegiatan'
					label='Jenis Kegiatan'
					placeholder='Jenis kegiatan usaha'
				/>
				<FormPhoneField
					control={control}
					fieldName='teleponTerlapor'
					label='Telepon/WhatsApp Pelaku'
					placeholder='No. Telp/WhatsApp Pelaku'
				/>
				<FormTextField
					control={control}
					description='Usaha/kegiatan yang diduga sebagai sumber permasalahan.'
					fieldName='sumberPencemaran'
					label='Sumber Permasalahan'
					placeholder='Nama usaha/kegiatan'
				/>
			</div>
		</div>
	);
};
