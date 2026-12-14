'use client';

import { CropIcon, ZoomInIcon, ZoomOutIcon } from 'lucide-react';
import { useState } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';

import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { getCroppedImg } from '@/shared/utils/crop-image';

export type ImageCropDialogProps = {
	open: boolean;
	imageSrc: string | null;
	fileName?: string;
	onClose: () => void;
	onCropComplete: (file: File) => void;
};

export const ImageCropDialog = ({
	open,
	imageSrc,
	fileName = 'sampul-berita.webp',
	onClose,
	onCropComplete
}: ImageCropDialogProps) => {
	const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
	const [zoom, setZoom] = useState(1);
	const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
	const [isProcessing, setIsProcessing] = useState(false);

	const handleConfirm = async () => {
		if (!imageSrc || !croppedAreaPixels) return;

		setIsProcessing(true);
		try {
			const croppedFile = await getCroppedImg(imageSrc, croppedAreaPixels, {
				outputWidth: 1200,
				outputHeight: 630,
				maxFileSizeKB: 95,
				fileName
			});
			onCropComplete(croppedFile);
			onClose();
		} catch (error) {
			console.error('Gagal memotong gambar:', error);
		} finally {
			setIsProcessing(false);
		}
	};

	const handleOpenChange = (isOpen: boolean) => {
		if (!isOpen && !isProcessing) {
			onClose();
		}
	};

	return (
		<Dialog onOpenChange={handleOpenChange} open={open}>
			<DialogContent className='sm:max-w-xl'>
				<DialogHeader>
					<DialogTitle className='flex items-center gap-2'>
						<CropIcon className='text-primary size-5' />
						<span>Atur & Potong Foto Sampul</span>
					</DialogTitle>
					<DialogDescription>
						Sesuaikan posisi dan perbesaran gambar agar pas dengan rasio standar 1200 x 630 (Open Graph).
					</DialogDescription>
				</DialogHeader>

				<div className='space-y-4 py-2'>
					{/* Cropper Container */}
					<div className='relative aspect-1200/630 w-full overflow-hidden rounded-xl bg-black/90'>
						{imageSrc && (
							<Cropper
								aspect={1200 / 630}
								crop={crop}
								cropShape='rect'
								image={imageSrc}
								objectFit='horizontal-cover'
								onCropChange={setCrop}
								onCropComplete={(_croppedArea, pixels) => setCroppedAreaPixels(pixels)}
								onZoomChange={setZoom}
								showGrid={true}
								zoom={zoom}
							/>
						)}
					</div>

					{/* Zoom Controls */}
					<div className='flex items-center gap-3 px-1'>
						<ZoomOutIcon className='text-muted-foreground size-4' />
						<input
							aria-label='Tingkat perbesaran foto'
							className='bg-muted accent-primary h-1.5 w-full cursor-pointer appearance-none rounded-lg'
							max={3}
							min={1}
							onChange={(e) => setZoom(Number(e.target.value))}
							step={0.05}
							type='range'
							value={zoom}
						/>
						<ZoomInIcon className='text-muted-foreground size-4' />
						<span className='text-muted-foreground w-12 text-right font-mono text-xs'>
							{zoom.toFixed(1)}x
						</span>
					</div>

					<p className='text-muted-foreground text-center text-[11px]'>
						Foto otomatis dipotong presisi menjadi <strong>1200 x 630 px</strong> berformat WebP dengan
						ukuran <strong>di bawah 100 KB</strong>.
					</p>
				</div>

				<DialogFooter className='gap-2 sm:gap-0'>
					<Button disabled={isProcessing} onClick={onClose} type='button' variant='outline'>
						Batal
					</Button>
					<Button disabled={isProcessing || !croppedAreaPixels} onClick={handleConfirm} type='button'>
						{isProcessing ? (
							<>
								<Spinner className='mr-1.5 size-4' />
								Memotong...
							</>
						) : (
							'Terapkan'
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
