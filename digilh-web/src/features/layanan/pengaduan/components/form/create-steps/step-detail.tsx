'use client';

import { useFormContext } from 'react-hook-form';

import type { PengaduanCreateInput } from '@/features/layanan/pengaduan/types';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { APP_CONFIG } from '@/shared/config/app-config';

export const StepDetail = () => {
	const { control } = useFormContext<PengaduanCreateInput>();

	return (
		<div className='fade-in slide-in-from-right-4 animate-in space-y-6 duration-300'>
			<h3 className='text-muted-foreground font-bold'>Uraian Pengaduan</h3>

			<div className='flex flex-col gap-4'>
				<FormTextField
					control={control}
					description={
						APP_CONFIG.isEnvironmentalWeb
							? 'Media lingkungan yang tercemar (misal: Air, Tanah, Udara)'
							: 'Uraian permasalahan'
					}
					fieldName='mediaLingkungan'
					label={
						APP_CONFIG.isEnvironmentalWeb ? 'Media Lingkungan yang Tercemar' : 'Uraian Permasalahan'
					}
					placeholder={
						APP_CONFIG.isEnvironmentalWeb
							? 'Contoh: Air Sungai, Udara, Tanah'
							: 'Jelaskan permasalahan yang Anda alami'
					}
				/>
				<FormTextareaField
					control={control}
					description='Keterangan pengaduan yang pernah dilakukan sebelumnya (jika ada)'
					fieldName='keteranganPengaduanSebelumnya'
					label='Keterangan Pengaduan Sebelumnya'
					placeholder='Jelaskan jika pernah mengadu sebelumnya'
				/>

				<FormTextareaField
					control={control}
					description={
						APP_CONFIG.isEnvironmentalWeb
							? 'Dampak yang dirasakan akibat pencemaran'
							: 'Dampak yang dirasakan akibat permasalahan'
					}
					fieldName='dampak'
					label={APP_CONFIG.isEnvironmentalWeb ? 'Dampak Lingkungan' : 'Dampak Permasalahan'}
					placeholder='Jelaskan dampak yang dirasakan'
					required
				/>

				<FormTextareaField
					control={control}
					description='Harapan tindakan penyelesaian yang diinginkan'
					fieldName='harapanTindakan'
					label='Harapan Tindakan'
					placeholder='Tuliskan harapan tindakan penyelesaian yang diinginkan'
					required
					rows={2}
				/>
			</div>
		</div>
	);
};
