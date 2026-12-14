'use client';

import { CircleAlertIcon, ImageIcon, UploadIcon, XIcon } from 'lucide-react';
import { getImageProps, type ImageProps } from 'next/image';
import { useState } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	type FileMetadata,
	type FileWithPreview,
	formatBytes,
	useFileUpload
} from '@/shared/hooks/use-file-upload';
import { cn } from '@/shared/utils/css';

type GalleryUploadProps = {
	maxFiles?: number;
	maxSize?: number;
	accept?: string;
	multiple?: boolean;
	className?: string;
	onFilesChange?: (files: FileWithPreview[]) => void;
	errorMessages?: string[];
	initialFiles?: FileMetadata[];
	imageProps?: Omit<ImageProps, 'src' | 'alt'>;
};

export const ImagesUpload = (props: GalleryUploadProps) => {
	const {
		maxFiles = 10,
		maxSize,
		accept = 'image/*',
		multiple = true,
		className,
		onFilesChange,
		errorMessages,
		initialFiles,
		imageProps
	} = props;
	const [selectedImage, setSelectedImage] = useState<string | null>(null);
	const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>({});
	const [isPreviewLoading, setIsPreviewLoading] = useState(false);

	const [
		{ files, isDragging, errors },
		{
			removeFile,
			clearFiles,
			handleDragEnter,
			handleDragLeave,
			handleDragOver,
			handleDrop,
			openFileDialog,
			getInputProps
		}
	] = useFileUpload({
		maxFiles,
		maxSize,
		accept,
		multiple,
		onFilesChange,
		initialFiles: initialFiles
	});

	const isImage = (file: File | FileMetadata) => {
		const type = file instanceof File ? file.type : file.type;
		return type.startsWith('image/');
	};

	return (
		<div className={cn('w-full', className)}>
			<div
				className={cn(
					'relative rounded-lg border border-dashed text-center transition-colors',
					isDragging
						? 'border-primary bg-primary/5'
						: 'border-muted-foreground/25 hover:border-muted-foreground/50'
				)}
				onDragEnter={handleDragEnter}
				onDragLeave={handleDragLeave}
				onDragOver={handleDragOver}
				onDrop={handleDrop}
				role='region'
			>
				<input {...getInputProps()} className='sr-only' />

				<div className='flex items-center gap-4 p-2'>
					<Button onClick={openFileDialog} type='button'>
						<UploadIcon className='h-4 w-4' />
						Pilih Gambar
					</Button>
					<div className='text-muted-foreground grow text-xs sm:text-sm'>
						<p className='max-sm:hidden'>
							Seret dan letakkan gambar di sini atau klik untuk memilih (maksimal {maxFiles} file)
						</p>
						<p className='sm:hidden'>Klik untuk memilih (maksimal {maxFiles} file)</p>
					</div>
				</div>
			</div>

			{files.length > 0 && (
				<div className='flex items-center justify-between pt-4'>
					<div className='flex items-center gap-4'>
						<h4 className='text-sm font-medium'>
							Foto Kejadian ({files.length}/{maxFiles})
						</h4>
						<div className='text-muted-foreground text-xs'>
							Ukuran: {formatBytes(files.reduce((acc, file) => acc + file.file.size, 0))}
						</div>
					</div>
					<Button onClick={clearFiles} size='sm' type='button' variant='outline'>
						Hapus Semua
					</Button>
				</div>
			)}

			{files.length > 0 && (
				<div className='flex flex-wrap gap-4 *:max-w-1/2 *:min-w-20 *:flex-1'>
					{files.map((fileItem) => {
						const canView = fileItem.preview && isImage(fileItem.file);
						const isFile = canView && fileItem.file?.size !== 0;
						const img = !isFile
							? getImageProps({
									quality: 100,
									...imageProps,
									alt: fileItem.file.name,
									// biome-ignore lint/style/noNonNullAssertion: <fileItem.preview>
									src: fileItem.preview!
								})?.props
							: undefined;

						return (
							<div className='group/item relative aspect-square max-h-20' key={fileItem.id}>
								{canView ? (
									<>
										{loadingImages[fileItem.id] !== false && (
											<div className='bg-muted/50 absolute inset-0 flex items-center justify-center rounded-lg border'>
												<Spinner className='text-muted-foreground size-6' />
											</div>
										)}
										<img
											alt={fileItem.file.name}
											className={cn(
												'h-full w-full cursor-zoom-in rounded-lg border object-cover transition-all group-hover/item:scale-105',
												loadingImages[fileItem.id] !== false ? 'opacity-0' : 'opacity-100'
											)}
											onClick={
												canView
													? () => {
															setSelectedImage(img?.src || fileItem.preview || null);
															setIsPreviewLoading(true);
														}
													: undefined
											}
											onLoad={() => setLoadingImages((prev) => ({ ...prev, [fileItem.id]: false }))}
											src={img?.src || fileItem.preview}
										/>
									</>
								) : (
									<div className='bg-muted flex h-full w-full items-center justify-center rounded-lg border'>
										<ImageIcon className='text-muted-foreground h-8 w-8' />
									</div>
								)}

								<div className='absolute top-0 right-0 z-10 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover/item:opacity-100'>
									<Button
										onClick={() => removeFile(fileItem.id)}
										size='icon-sm'
										type='button'
										variant='secondary'
									>
										<XIcon className='opacity-100/8' />
									</Button>
								</div>

								<div className='absolute right-0 bottom-0 left-0 rounded-b-lg bg-black/70 p-2 text-white opacity-0 transition-opacity group-hover/item:opacity-100'>
									<p className='truncate text-xs font-medium'>{fileItem.file.name}</p>
									<p className='text-xs text-gray-300'>{formatBytes(fileItem.file.size)}</p>
								</div>
							</div>
						);
					})}
				</div>
			)}

			{[...errors, ...(errorMessages || [])].length > 0 && (
				<Alert className='mt-5' variant='destructive'>
					<CircleAlertIcon />
					<AlertTitle>File bukti tidak valid</AlertTitle>
					<AlertDescription>
						{[...errors, ...(errorMessages || [])].map((error, index) => (
							<p className='last:mb-0' key={index}>
								{error}
							</p>
						))}
					</AlertDescription>
				</Alert>
			)}

			<Dialog onOpenChange={(open) => !open && setSelectedImage(null)} open={!!selectedImage}>
				<DialogContent className='**:data-[slot=dialog-close]:bg-background **:data-[slot=dialog-close]:text-muted-foreground **:data-[slot=dialog-close]:hover:text-foreground max-h-[calc(100vh-10rem)] w-fit border-none bg-transparent p-0 shadow-none **:data-[slot=dialog-close]:-inset-e-7 **:data-[slot=dialog-close]:-top-7 **:data-[slot=dialog-close]:size-7 **:data-[slot=dialog-close]:rounded-full sm:max-w-full'>
					<DialogHeader className='sr-only'>
						<DialogTitle>Image Preview</DialogTitle>
					</DialogHeader>
					<div className='flex w-full items-center justify-center overflow-hidden'>
						{selectedImage && (
							<>
								{isPreviewLoading && (
									<div className='absolute inset-0 flex items-center justify-center'>
										<Spinner className='size-8 text-white' />
									</div>
								)}
								<img
									alt='Preview'
									className={cn(
										'h-fit w-auto rounded-lg object-contain transition-opacity duration-300',
										isPreviewLoading ? 'opacity-0' : 'opacity-100'
									)}
									onLoad={() => setIsPreviewLoading(false)}
									src={selectedImage}
								/>
							</>
						)}
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
};
