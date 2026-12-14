'use client';

import { CameraIcon, MapPinIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import { ImageStorage } from '@/shared/components/ui/image';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { cn } from '@/shared/utils/css';
import type { PresensiLog } from '../../types';

const MapView = dynamic(() => import('@/shared/components/map/map-view').then((m) => m.MapView), {
	ssr: false,
	loading: () => (
		<div className='bg-muted text-muted-foreground flex h-87.5 w-full animate-pulse items-center justify-center rounded-lg border text-xs'>
			Memuat Peta...
		</div>
	)
});

type LogMediaPreviewProps = { data: PresensiLog };

export const LogMediaPreview = ({ data }: LogMediaPreviewProps) => {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const pengaturan = data.pengaturan;

	const officeLat = pengaturan?.latitude ? Number.parseFloat(pengaturan.latitude) : -8.359505;
	const officeLng = pengaturan?.longitude ? Number.parseFloat(pengaturan.longitude) : 123.459148;
	const officeRadius = pengaturan?.radius ? Number(pengaturan.radius) : 100;

	const checkInPos =
		data.latitude && data.longitude
			? { lat: Number.parseFloat(data.latitude), lng: Number.parseFloat(data.longitude) }
			: null;

	const canPreviewImage = !!data.fotoUrl;

	return (
		<div className='min-w-full space-y-4'>
			<div>
				<h4 className='text-foreground/80 mb-2 flex items-center gap-1.5 text-sm font-semibold'>
					<MapPinIcon className='text-primary size-4' />
					Peta Lokasi Presensi
				</h4>
				<MapView
					checkInPosition={checkInPos}
					position={{ lat: officeLat, lng: officeLng }}
					radius={officeRadius}
					title={data.pegawai?.namaSkpd}
				/>
			</div>
			{canPreviewImage && (
				<div>
					<h4 className='text-foreground/80 mb-2 flex items-center gap-1.5 text-sm font-semibold'>
						<CameraIcon className='text-primary size-4' />
						Foto Selfie Pegawai
					</h4>
					<div className='grid grid-cols-2 gap-4'>
						<div className='bg-card flex flex-col items-center rounded-lg border p-2 text-center shadow-xs'>
							<span className='text-muted-foreground mb-1.5 text-xs font-semibold'>Selfie Masuk</span>
							{/* biome-ignore lint/a11y/noStaticElementInteractions: Klik foto preview */}
							<div
								className={cn(
									'border-muted bg-muted relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-md border',
									data.fotoUrl && 'cursor-pointer'
								)}
								onClick={() => data.fotoUrl && setIsPreviewOpen(true)}
							>
								{data.fotoUrl ? (
									<ImageStorage
										alt='Selfie Masuk'
										className='h-full w-full object-cover transition-transform duration-300 hover:scale-105'
										fill
										src={data.fotoUrl}
									/>
								) : (
									<div className='text-muted-foreground flex flex-col items-center gap-1 text-[10px]'>
										<CameraIcon className='text-muted-foreground/50 size-6' />
										Tidak ada foto
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			)}

			<Dialog onOpenChange={setIsPreviewOpen} open={isPreviewOpen}>
				<DialogContent className='flex max-w-2xl items-center justify-center overflow-hidden border-none bg-transparent p-0 shadow-none'>
					<DialogHeader className='sr-only'>
						<DialogTitle>Pratinjau Foto Selfie</DialogTitle>
					</DialogHeader>
					<ImageStorage alt='Pratinjau Foto Selfie' src={data.fotoUrl} />
				</DialogContent>
			</Dialog>
		</div>
	);
};
