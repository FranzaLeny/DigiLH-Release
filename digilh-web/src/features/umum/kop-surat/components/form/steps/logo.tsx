'use client';

import { type Control, useWatch } from 'react-hook-form';

import { FormFileField } from '@/shared/components/field/file';
import { getStorageUrl } from '@/shared/utils/storage';
import { DEFAULT_KOP_LOGO_GARUDA, DEFAULT_KOP_LOGO_URL } from '../../../constants';
import type { InputCreateSchema } from '../../../schema';
import { LogoStyleFields } from '../style-fields';

type StepLogoProps = {
	control: Control<InputCreateSchema>;
	topLogo1?: string | null;
	topLogo2?: string | null;
	bottomLogo1?: string | null;
	bottomLogo2?: string | null;
};

type SingleLogoPreviewProps = { fallbackUrl: string | null | undefined; alt: string };

const SingleLogoPreview = ({ fallbackUrl, alt }: SingleLogoPreviewProps) => {
	const resolvedSrc = getStorageUrl(fallbackUrl);

	if (!resolvedSrc) return null;

	return (
		<div className='bg-secondary/10 mt-6 flex h-20 w-20 shrink-0 items-center justify-center rounded-md border p-2'>
			<img alt={alt} className='max-h-full max-w-full object-contain' src={resolvedSrc} />
		</div>
	);
};

export const StepLogo = ({
	control,
	topLogo1,
	topLogo2,
	bottomLogo1,
	bottomLogo2
}: StepLogoProps) => {
	const jenis = useWatch({ control, name: 'jenis' });

	const [topLogo1_file, topLogo2_file, bottomLogo1_file, bottomLogo2_file] = useWatch({
		control,
		name: ['topLogo1_file', 'topLogo2_file', 'bottomLogo1_file', 'bottomLogo2_file']
	});
	const textBottom = useWatch({
		control,
		name: ['bottomBaris1', 'bottomBaris2', 'bottomBaris3', 'bottomBaris4']
	});
	const hasBottomText = textBottom.some((text) => !!text);
	const hasFooter = jenis !== 1 && hasBottomText;

	return (
		<>
			<h2 className='text-primary text-lg font-bold'>Upload Logo</h2>
			<h3 className='text-sm font-medium'>Logo Atas (Header)</h3>
			<div className='flex min-w-full gap-4'>
				<label className='flex-1' htmlFor='topLogo1_file'>
					<FormFileField
						accept='image/png, image/jpeg, image/jpg, image/webp'
						className={topLogo1 || topLogo1_file ? 'border-b-none rounded-b-none' : undefined}
						control={control}
						fieldName='topLogo1_file'
						label={String(jenis) === '2' ? 'Logo Atas' : 'Logo Kiri'}
						multiple={false}
						placeholder='Biarkan kosong jika menggunakan logo default'
					/>
					{(topLogo1 || topLogo1_file) && (
						<LogoStyleFields
							className='border-t-none rounded-t-none'
							control={control}
							name='topLogo1Style'
						/>
					)}
				</label>
				<SingleLogoPreview
					alt='Preview Logo Kiri'
					fallbackUrl={topLogo1 || (jenis !== 1 ? DEFAULT_KOP_LOGO_GARUDA : DEFAULT_KOP_LOGO_URL)}
				/>
			</div>
			{String(jenis) !== '2' && (
				<div className='flex min-w-full gap-4'>
					<label className='flex-1' htmlFor='topLogo2_file'>
						<FormFileField
							accept='image/png, image/jpeg, image/jpg, image/webp'
							className={topLogo2 || topLogo2_file ? 'border-b-none rounded-b-none' : undefined}
							control={control}
							fieldName='topLogo2_file'
							id='topLogo2_file'
							label='Logo Kanan'
							multiple={false}
						/>
						{(topLogo2 || topLogo2_file) && (
							<LogoStyleFields
								className='border-t-none rounded-t-none'
								control={control}
								name='topLogo2Style'
							/>
						)}
					</label>
					<SingleLogoPreview alt='Preview Logo Kanan' fallbackUrl={topLogo2} />
				</div>
			)}
			{hasFooter && (
				<>
					<h3 className='mt-4 text-sm font-medium'>Logo Bawah (Footer)</h3>
					<div className='flex min-w-full gap-4'>
						<label className='flex-1' htmlFor='bottomLogo1_file'>
							<FormFileField
								accept='image/png, image/jpeg, image/jpg, image/webp'
								className={bottomLogo1 || bottomLogo1_file ? 'border-b-none rounded-b-none' : undefined}
								control={control}
								fieldName='bottomLogo1_file'
								id='bottomLogo1_file'
								label='Logo'
								multiple={false}
								placeholder='Biarkan kosong jika menggunakan logo default'
							/>
							{(bottomLogo1 || bottomLogo1_file) && (
								<LogoStyleFields
									className='border-t-none rounded-t-none'
									control={control}
									name='bottomLogo1Style'
								/>
							)}
						</label>
						<SingleLogoPreview alt='Preview Logo Bawah Kiri' fallbackUrl={bottomLogo1} />
					</div>
					<div className='flex min-w-full gap-4'>
						<label className='flex-1' htmlFor='bottomLogo2_file'>
							<FormFileField
								accept='image/png, image/jpeg, image/jpg, image/webp'
								className={bottomLogo2 || bottomLogo2_file ? 'border-b-none rounded-b-none' : undefined}
								control={control}
								fieldName='bottomLogo2_file'
								label='Logo Kanan'
								multiple={false}
							/>
							{(bottomLogo2 || bottomLogo2_file) && (
								<LogoStyleFields
									className='border-t-none rounded-t-none'
									control={control}
									name='bottomLogo2Style'
								/>
							)}
						</label>
						<SingleLogoPreview alt='Preview Logo Bawah Kanan' fallbackUrl={bottomLogo2} />
					</div>
				</>
			)}
		</>
	);
};
