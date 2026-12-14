'use client';

import { useCallback } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import type { InputCreateSchema, OutputCreateSchema } from '@/features/layanan/pengaduan/schema';
import { ImagesUpload } from '@/shared/components/ui/image-upload';
import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import type { FileWithPreview } from '@/shared/hooks/use-file-upload';

export const StepKonfirmasi = () => {
	const {
		control,
		formState: { errors },
		setValue
	} = useFormContext<InputCreateSchema, unknown, OutputCreateSchema>();

	const handleFilesChange = useCallback(
		(files: FileWithPreview[]) => {
			setValue('images', files, { shouldDirty: true, shouldValidate: true });
		},
		[setValue]
	);
	return (
		<div className='fade-in slide-in-from-right-4 animate-in space-y-4 duration-300'>
			<h3 className='text-muted-foreground mb-4 font-bold'>Privasi Identitas</h3>

			<ImagesUpload
				accept='image/*'
				errorMessages={errors?.images?.message ? [errors?.images?.message] : []}
				maxFiles={5}
				multiple
				onFilesChange={handleFilesChange}
			/>
			<div className='flex flex-wrap gap-4 *:min-w-full *:flex-1 *:md:min-w-sm'>
				<div className='rounded-md border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800'>
					<strong>Jaminan Kerahasiaan Identitas:</strong>
					<br />
					Seluruh informasi identitas pelapor akan dirahasiakan dan dilindungi sesaui dengan peraturan
					perundang-undangan yang berlaku.
				</div>

				<label
					className='flex flex-row items-center space-x-3 rounded-md border p-4'
					htmlFor='isConfirmed'
				>
					<Controller
						control={control}
						name='isConfirmed'
						render={({ field }) => (
							<Checkbox checked={!!field.value} id='isConfirmed' onCheckedChange={field.onChange} />
						)}
					/>
					<div className='space-y-1 leading-none'>
						<div>
							Saya bertanggung jawab atas kebenaran laporan yang diberikan dan bersedia dikonfirmasi
							apabila diperlukan.
						</div>
						{errors.isConfirmed && (
							<p className='text-destructive text-sm'>{errors.isConfirmed.message as string}</p>
						)}
					</div>
				</label>
			</div>
		</div>
	);
};
