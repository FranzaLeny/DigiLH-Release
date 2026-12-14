import { Building2Icon, CheckCircle2Icon, MapPinIcon, TargetIcon } from 'lucide-react';
import { cacheTag } from 'next/cache';

import { getServerOrganisasi } from '@/features/sistem/organisasi/server';
import type { OrganisasiDetail } from '@/features/sistem/organisasi/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Separator } from '@/shared/components/ui/shadcn/separator';
import { MapFacade } from './map-facade';

// Data dummy bawaan sebagai fallback jika API belum menyediakan data
type AboutData = {
	address: string;
	visionDescription: string;
	misiList: string[];
	latitude?: string | null;
	longitude?: string | null;
	title: string;
	description: string;
	mapUrl?: string | null;
};
type AboutSectionProps = {
	badge: string;
	addressTitle: string;
	visionTitle: string;
	misiTitle: string;
};

const DEFAULT_ABOUT_DATA: AboutSectionProps = {
	badge: 'Profil Instansi',
	visionTitle: 'Visi',
	misiTitle: 'Misi',
	addressTitle: 'Alamat Kami'
};

const populateData = (data: OrganisasiDetail | null | undefined): AboutData => {
	const address = [data?.alamatJalan, data?.desaKel, data?.kecamatan, data?.kabupatenKota]
		.filter(Boolean)
		.join(', ');
	return {
		address,
		description: data?.deskripsi || '',
		misiList: data?.misi || [],
		title: data?.nama || '',
		visionDescription: data?.visi || '',
		latitude: data?.latitude,
		longitude: data?.longitude,
		mapUrl: data?.mapUrl
	};
};

export const AboutSection = async (props: AboutSectionProps) => {
	'use cache';
	cacheTag('about', 'organisasi');
	const org = await getServerOrganisasi().then(populateData);
	const badge = props.badge || DEFAULT_ABOUT_DATA.badge;
	const visionTitle = props.visionTitle || DEFAULT_ABOUT_DATA.visionTitle;
	const misiTitle = props.misiTitle || DEFAULT_ABOUT_DATA.misiTitle;
	const addressTitle = props.addressTitle || DEFAULT_ABOUT_DATA.addressTitle;

	let googleMapUrl = org.mapUrl;
	if (googleMapUrl) {
		try {
			const parsed = new URL(googleMapUrl);
			if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
				googleMapUrl = null;
			} else if (
				(parsed.hostname.includes('google.com') || parsed.hostname.includes('maps.google.')) &&
				!parsed.searchParams.has('output')
			) {
				parsed.searchParams.set('output', 'embed');
				googleMapUrl = parsed.toString();
			}
		} catch {
			googleMapUrl = null;
		}
	}
	if (!googleMapUrl && org.latitude && org.longitude) {
		googleMapUrl = `https://maps.google.com/maps?q=${org.latitude},${org.longitude}&output=embed`;
	}

	return (
		<section
			aria-labelledby='about-heading'
			className='border-border/40 w-full border-b py-14 md:py-20'
			id='about'
		>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				<div className='grid items-start gap-10 lg:grid-cols-12 lg:gap-12'>
					{/* Left Column: Official Profile, Vision & Functions */}

					<div className='flex flex-col space-y-6 lg:col-span-7'>
						<div>
							<Badge
								className='mb-3 rounded-full border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
								variant='outline'
							>
								{badge}
							</Badge>
							<h2
								className='text-foreground text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl'
								id='about-heading'
							>
								{org.title}
							</h2>
							<p className='text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base'>
								{org.description}
							</p>
						</div>

						{/* Vision Card */}
						<div className='rounded-xl border border-emerald-800/20 bg-emerald-50/50 p-4 sm:p-5 dark:border-emerald-500/20 dark:bg-emerald-950/30'>
							<div className='flex items-start gap-3'>
								<div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-white dark:bg-emerald-700'>
									<TargetIcon className='h-5 w-5' />
								</div>
								<div>
									<h3 className='text-sm font-bold text-emerald-900 sm:text-base dark:text-emerald-300'>
										{visionTitle}
									</h3>
									<p className='mt-1 text-xs leading-relaxed font-medium text-emerald-950/80 sm:text-sm dark:text-emerald-200/90'>
										"{org.visionDescription}"
									</p>
								</div>
							</div>
						</div>

						{/* Core Functions / Misi */}
						<div className='space-y-3 pt-2'>
							<h3 className='text-foreground text-sm font-bold sm:text-base'>{misiTitle}</h3>
							<ul className='grid gap-2.5 sm:grid-cols-2'>
								{org.misiList.map((item) => (
									<li
										className='border-border/60 bg-card text-muted-foreground flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-relaxed shadow-2xs'
										key={item}
									>
										<CheckCircle2Icon className='mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
										<span className='text-foreground/90'>{item}</span>
									</li>
								))}
							</ul>
						</div>
					</div>

					{/* Right Column: Office Address, Map & Working Hours */}
					<div className='lg:col-span-5'>
						<div className='border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6'>
							<div className='flex items-center gap-3'>
								<div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white dark:bg-emerald-700'>
									<Building2Icon className='h-6 w-6' />
								</div>
								<div>
									<h3 className='text-foreground text-base font-bold'>{org.title}</h3>
								</div>
							</div>

							<Separator className='my-4' />

							{/* Address */}
							<div className='flex items-start gap-3 text-xs sm:text-sm'>
								<MapPinIcon className='mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
								<div>
									<p className='text-foreground font-semibold'>{addressTitle}:</p>
									<p className='text-muted-foreground mt-0.5 leading-relaxed'>{org.address}</p>
								</div>
							</div>

							{/* Interactive MapView */}
							{googleMapUrl && (
								<MapFacade
									externalMapUrl={org.mapUrl || undefined}
									mapUrl={googleMapUrl}
									title={org.title}
								/>
							)}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};
