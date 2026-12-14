'use client';

import { ExternalLinkIcon, MapPinIcon } from 'lucide-react';
import { useState } from 'react';

import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';

type MapFacadeProps = { mapUrl: string; title: string; externalMapUrl?: string };

const isValidMapUrl = (url: string) => {
	try {
		const parsed = new URL(url);
		return parsed.protocol === 'https:' || parsed.protocol === 'http:';
	} catch {
		return false;
	}
};

export const MapFacade = ({ mapUrl, title, externalMapUrl }: MapFacadeProps) => {
	const [isInteractive, setIsInteractive] = useState(false);
	const safeMapUrl = isValidMapUrl(mapUrl) ? mapUrl : '';
	const rawDirectUrl = externalMapUrl || safeMapUrl.replace('&output=embed', '');
	const directMapUrl = isValidMapUrl(rawDirectUrl) ? rawDirectUrl : '';

	if (isInteractive && safeMapUrl) {
		return (
			<div className='border-border/70 mt-4 overflow-hidden rounded-xl border shadow-xs'>
				<iframe
					className='h-72 w-full border-0'
					loading='lazy'
					sandbox='allow-scripts allow-same-origin'
					src={safeMapUrl}
					title={`Peta Lokasi ${title}`}
				/>
			</div>
		);
	}

	return (
		<div className='border-border/70 bg-muted/30 relative mt-4 flex h-72 w-full flex-col items-center justify-center overflow-hidden rounded-xl border p-4 text-center shadow-xs'>
			<div className='absolute inset-0 -z-1 bg-radial-[at_center] from-emerald-800/10 to-transparent opacity-70' />
			<div className='border-border/50 absolute inset-4 -z-1 rounded-lg border border-dashed opacity-40' />

			<div className='mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 shadow-xs dark:bg-emerald-950 dark:text-emerald-300'>
				<MapPinIcon className='h-6 w-6' />
			</div>

			<p className='text-foreground text-sm font-semibold'>{title}</p>
			<p className='text-muted-foreground mt-1 max-w-xs text-xs'>
				Peta interaktif dapat dimuat langsung atau dibuka melalui aplikasi Google Maps.
			</p>

			<div className='mt-4 flex flex-wrap items-center justify-center gap-2.5'>
				<Button
					aria-label={`Tampilkan peta interaktif ${title}`}
					className='rounded-lg text-xs font-semibold'
					onClick={() => setIsInteractive(true)}
					size='sm'
					type='button'
					variant='default'
				>
					Tampilkan Peta
				</Button>

				{directMapUrl && (
					<Button
						aria-label={`Buka ${title} di Google Maps`}
						className='rounded-lg text-xs font-semibold'
						nativeButton={false}
						render={
							<Link href={directMapUrl} prefetch={false} rel='noopener noreferrer' target='_blank' />
						}
						size='sm'
						variant='outline'
					>
						<span>Buka Google Maps</span>
						<ExternalLinkIcon className='ml-1.5 h-3.5 w-3.5' />
					</Button>
				)}
			</div>
		</div>
	);
};
