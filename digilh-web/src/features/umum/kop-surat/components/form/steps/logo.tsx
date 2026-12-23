'use client';

import { Trash2Icon } from 'lucide-react';
import { type Control, useWatch } from 'react-hook-form';

import { FormFileField } from '@/shared/components/field/file';
import { Button } from '@/shared/components/ui/shadcn/button';
import { getStorageUrl, isStorageKey } from '@/shared/utils/storage';
import {
	DEFAULT_KOP_LOGO_GARUDA,
	DEFAULT_KOP_LOGO_URL,
	type FILE_FIELDS
} from '../../../constants';
import type { InputCreateSchema } from '../../../schema';
import { LogoStyleFields } from '../style-fields';

type LogoFieldName = (typeof FILE_FIELDS)[number];

type StepLogoProps = {
	control: Control<InputCreateSchema>;
	topLogo1?: string | null;
	topLogo2?: string | null;
	bottomLogo1?: string | null;
	bottomLogo2?: string | null;
	onRemoveLogo?: (field: LogoFieldName) => void;
};

type SingleLogoPreviewProps = {
	fallbackUrl: string | null | undefined;
	alt: string;
	canRemove?: boolean;
	onRemove?: () => void;
	removeLabel?: string;
	isDefault?: boolean;
};

const hasCustomLogo = (logoValue?: string | null, fileValue?: File | null) =>
	Boolean(fileValue || (logoValue && (isStorageKey(logoValue) || logoValue.startsWith('blob:'))));

const SingleLogoPreview = ({
	fallbackUrl,
	alt,
	canRemove,
	onRemove,
	removeLabel = 'Hapus logo',
	isDefault
}: SingleLogoPreviewProps) => {
	const resolvedSrc = getStorageUrl(fallbackUrl);

	if (!resolvedSrc) return null;

	return (
		<div className='mt-6 flex shrink-0 flex-col items-center gap-1'>
			<div className='bg-secondary/10 relative flex h-20 w-20 items-center justify-center rounded-md border p-2'>
				<img alt={alt} className='max-h-full max-w-full object-contain' src={resolvedSrc} />
				{canRemove && onRemove && (
					<Button
						aria-label={removeLabel}
						className='absolute -top-2 -right-2 size-6 rounded-full shadow-sm'
						onClick={(e) => {
							e.stopPropagation();
							onRemove();
						}}
						size='icon-xs'
						title={removeLabel}
						type='button'
						variant='destructive'
					>
						<Trash2Icon className='size-3.5' />
					</Button>
				)}
			</div>
			{isDefault && <span className='text-muted-foreground text-[10px] font-medium'>Default</span>}
		</div>
	);
};

export const StepLogo = ({
	control,
	topLogo1,
	topLogo2,
	bottomLogo1,
	bottomLogo2,
	onRemoveLogo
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

	const canRemoveTopLogo1 = hasCustomLogo(topLogo1, topLogo1_file);
	const canRemoveTopLogo2 = hasCustomLogo(topLogo2, topLogo2_file);
	const canRemoveBottomLogo1 = hasCustomLogo(bottomLogo1, bottomLogo1_file);
	const canRemoveBottomLogo2 = hasCustomLogo(bottomLogo2, bottomLogo2_file);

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
					canRemove={canRemoveTopLogo1}
					fallbackUrl={topLogo1 || (jenis !== 1 ? DEFAULT_KOP_LOGO_GARUDA : DEFAULT_KOP_LOGO_URL)}
					isDefault={!canRemoveTopLogo1}
					onRemove={() => onRemoveLogo?.('topLogo1')}
					removeLabel='Hapus & gunakan logo default'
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
					<SingleLogoPreview
						alt='Preview Logo Kanan'
						canRemove={canRemoveTopLogo2}
						fallbackUrl={topLogo2}
						onRemove={() => onRemoveLogo?.('topLogo2')}
						removeLabel='Hapus logo kanan'
					/>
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
						<SingleLogoPreview
							alt='Preview Logo Bawah Kiri'
							canRemove={canRemoveBottomLogo1}
							fallbackUrl={bottomLogo1}
							onRemove={() => onRemoveLogo?.('bottomLogo1')}
							removeLabel='Hapus logo bawah kiri'
						/>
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
						<SingleLogoPreview
							alt='Preview Logo Bawah Kanan'
							canRemove={canRemoveBottomLogo2}
							fallbackUrl={bottomLogo2}
							onRemove={() => onRemoveLogo?.('bottomLogo2')}
							removeLabel='Hapus logo bawah kanan'
						/>
					</div>
				</>
			)}
		</>
	);
};
