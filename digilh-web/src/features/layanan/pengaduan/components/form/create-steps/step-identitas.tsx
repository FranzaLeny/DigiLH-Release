'use client';

import { Phone } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import type { PengaduanCreateInput } from '@/features/layanan/pengaduan/types';
import { FormPhoneField } from '@/shared/components/field/phone';
import { FormTextField } from '@/shared/components/field/text';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/shadcn/tooltip';

export const StepIdentitas = () => {
	const { control, setValue, trigger, watch } = useFormContext<PengaduanCreateInput>();

	const handleFillWhatsapp = async () => {
		const isValid = await trigger('teleponPelapor');
		const tlp = watch('teleponPelapor');
		if (isValid) {
			setValue('noWaPelapor', tlp);
		}
	};

	return (
		<div className='fade-in slide-in-from-right-4 animate-in space-y-2 rounded-lg duration-300'>
			<h3 className='text-muted-foreground font-bold'>Identitas Pelapor</h3>
			<div className='flex flex-wrap gap-4 *:min-w-full *:flex-1 *:md:min-w-xs'>
				<FormTextField
					control={control}
					fieldName='namaPelapor'
					label='Nama Lengkap'
					placeholder='Nama pelapor sesuai KTP'
					required
				/>
				<FormTextField
					control={control}
					fieldName='emailPelapor'
					label='Email'
					placeholder='Alamat email pelapor'
					required
				/>

				<FormTextField
					control={control}
					fieldName='desaPelapor'
					label='Desa/Kelurahan'
					placeholder='Desa/Kelurahan'
					required
				/>
				<FormTextField
					control={control}
					fieldName='kecamatanPelapor'
					label='Kecamatan'
					placeholder='Kecamatan Pelapor'
					required
				/>
				<FormTextField
					control={control}
					fieldName='kabupatenPelapor'
					label='Kabupaten/Kota'
					placeholder='Kabupaten/Kota Pelapor'
					required
				/>
				<FormTextField
					control={control}
					fieldName='provinsiPelapor'
					label='Provinsi'
					placeholder='Provinsi Pelapor'
					required
				/>
				<FormPhoneField
					control={control}
					fieldName='teleponPelapor'
					label='Telepon'
					placeholder='Nomor Telepon Pelapor'
					required
				/>
				<div className='relative flex min-w-full flex-1 items-end gap-2'>
					<Tooltip>
						<TooltipTrigger
							className='flex-none'
							render={<Button onClick={handleFillWhatsapp} size='icon' variant='outline' />}
						>
							<Phone className='size-4' />
						</TooltipTrigger>
						<TooltipContent>
							<p>Sama Dengan Nomor TLP</p>
						</TooltipContent>
					</Tooltip>
					<FormPhoneField
						className='min-w-auto'
						control={control}
						description='Nomor WhatsApp Pelapor'
						fieldName='noWaPelapor'
						label='WhatsApp'
					/>
				</div>
				<FormTextField
					control={control}
					description='Hubungan antara pengadu dengan kasus'
					fieldName='hubunganPelapor'
					label='Hubungan dengan Kasus'
					placeholder='Contoh: Korban terdampak langsung, Saksi mata'
				/>
				<FormTextField
					control={control}
					fieldName='alamatPelapor'
					label='Alamat'
					placeholder='Alamat lengkap pelapor'
					required
				/>
			</div>
		</div>
	);
};
