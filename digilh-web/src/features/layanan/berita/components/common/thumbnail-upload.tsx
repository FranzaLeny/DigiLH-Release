'use client';

import { ImagePlusIcon, Trash2Icon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/shared/components/ui/shadcn/button';
import { cn } from '@/shared/utils/css';
import { getStorageUrl } from '@/shared/utils/storage';
import { ImageCropDialog } from './image-crop-dialog';

type ThumbnailUploadProps = {
	value?: string | null;
	onChange: (value: string | null) => void;
	onFileChange?: (file: File | null) => void;
	disabled?: boolean;
	className?: string;
};

export const ThumbnailUpload = ({
	value,
	onChange,
	onFileChange,
	disabled = false,
	className
}: ThumbnailUploadProps) => {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [isCropOpen, setIsCropOpen] = useState(false);
	const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
	const [selectedFileName, setSelectedFileName] = useState<string>('sampul-berita.webp');
	const previewUrlRef = useRef<string | null>(null);

	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// Buat URL pratinjau lokal untuk dialog pemotong
		const objectUrl = URL.createObjectURL(file);
		setCropImageSrc(objectUrl);
		setSelectedFileName(file.name);
		setIsCropOpen(true);

		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	const handleCloseCrop = () => {
		setIsCropOpen(false);
		if (cropImageSrc) {
			URL.revokeObjectURL(cropImageSrc);
			setCropImageSrc(null);
		}
	};

	const handleCropComplete = (croppedFile: File) => {
		handleCloseCrop();
		if (previewUrlRef.current) {
			URL.revokeObjectURL(previewUrlRef.current);
		}
		const localBlobUrl = URL.createObjectURL(croppedFile);
		previewUrlRef.current = localBlobUrl;
		onChange(localBlobUrl);
		onFileChange?.(croppedFile);
	};

	const handleRemove = () => {
		if (previewUrlRef.current) {
			URL.revokeObjectURL(previewUrlRef.current);
			previewUrlRef.current = null;
		}
		onFileChange?.(null);
		onChange(null);
	};

	useEffect(() => {
		return () => {
			if (previewUrlRef.current) {
				URL.revokeObjectURL(previewUrlRef.current);
			}
			if (cropImageSrc) {
				URL.revokeObjectURL(cropImageSrc);
			}
		};
	}, [cropImageSrc]);

	const displayUrl = value ? getStorageUrl(value) : null;

	return (
		<div className={cn('space-y-2', className)}>
			<input
				accept='image/jpeg,image/png,image/webp'
				className='hidden'
				disabled={disabled}
				onChange={handleFileSelect}
				ref={fileInputRef}
				type='file'
			/>

			{displayUrl ? (
				<div className='group bg-muted relative aspect-1200/630 w-full overflow-hidden rounded-xl border'>
					<img
						alt='Thumbnail Berita'
						className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-105'
						src={displayUrl}
					/>
					<div className='absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100'>
						<Button
							disabled={disabled}
							onClick={() => fileInputRef.current?.click()}
							size='sm'
							type='button'
							variant='secondary'
						>
							Ganti
						</Button>
						<Button
							disabled={disabled}
							onClick={handleRemove}
							size='sm'
							type='button'
							variant='destructive'
						>
							<Trash2Icon className='size-4' />
						</Button>
					</div>
				</div>
			) : (
				<div
					className={cn(
						'flex aspect-1200/630 w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-4 text-center transition-colors',
						'border-border hover:border-primary/60 hover:bg-muted/40',
						disabled && 'pointer-events-none opacity-60'
					)}
					onClick={() => fileInputRef.current?.click()}
					onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
					role='button'
					tabIndex={0}
				>
					<div className='text-muted-foreground flex flex-col items-center gap-2'>
						<div className='bg-muted rounded-full p-3'>
							<ImagePlusIcon className='text-muted-foreground size-6' />
						</div>
						<div className='space-y-1'>
							<p className='text-foreground text-xs font-medium'>Klik untuk pilih foto sampul</p>
							<p className='text-muted-foreground text-[11px]'>
								Otomatis di-crop 1200 x 630 px (Standar OG Image &lt; 100 KB)
							</p>
						</div>
					</div>
				</div>
			)}

			<ImageCropDialog
				fileName={selectedFileName}
				imageSrc={cropImageSrc}
				onClose={handleCloseCrop}
				onCropComplete={handleCropComplete}
				open={isCropOpen}
			/>
		</div>
	);
};
