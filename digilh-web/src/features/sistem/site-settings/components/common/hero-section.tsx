import { ArrowRightIcon, LandmarkIcon } from 'lucide-react';
import { cacheTag } from 'next/cache';
import { getImageProps } from 'next/image';

import { getServerOrganisasi } from '@/features/sistem/organisasi/server';
import type { OrganisasiDetail } from '@/features/sistem/organisasi/types';
import { Button } from '@/shared/components/ui/button';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { KeywordsPills, SearchSection, ServiceButton } from './hero-client';

// Data dummy bawaan sebagai fallback jika API belum menyediakan data
type HeroData = { title: string; subtitle: string; description: string; bannerUrl: string };
type Props = { badge: string };

const populateData = (data: OrganisasiDetail | null | undefined): HeroData => {
	return {
		description: data?.heroDeskripsi || '',
		subtitle: data?.nama || '',
		title: data?.heroTitle || '',
		bannerUrl: data?.heroBannerUrl || '/images/landing/hero-lembata.webp'
	};
};

export const HeroSection = async (props: Props) => {
	'use cache';
	cacheTag('hero', 'organisasi');
	const hero = await getServerOrganisasi().then(populateData);
	const badge = props.badge || 'Portal Resmi';
	let imageSrc = hero.bannerUrl;
	let imageSrcSet: string | undefined;
	try {
		const { props: imageProps } = getImageProps({
			src: hero.bannerUrl,
			alt: hero.title,
			height: 800,
			width: 1200,
			preload: true
		});
		imageSrc = imageProps.src;
		imageSrcSet = imageProps.srcSet;
	} catch {
		imageSrc = hero.bannerUrl;
	}

	return (
		<section
			aria-labelledby='hero-heading'
			className='via-background/50 to-background relative w-full overflow-hidden bg-linear-to-b from-transparent py-10 md:py-16 lg:py-20'
			id='home'
		>
			<img
				alt={hero.title}
				className='absolute inset-0 -z-1 size-full object-cover object-center opacity-50 dark:opacity-40'
				fetchPriority='high'
				src={imageSrc}
				srcSet={imageSrcSet}
			/>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				<div className='grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12'>
					{/* Left Column: Official Heading, Search & Call-to-Actions (7 Cols) */}
					<div className='flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left'>
						{/* Official Institution Badge */}
						<div className='pb-4 uppercase'>
							<Badge
								className='rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
								variant='default'
							>
								<LandmarkIcon className='size-3.5 text-emerald-700 dark:text-emerald-400' />
								{badge}
							</Badge>
						</div>

						{/* Primary H1 Heading */}
						<h1
							className='text-foreground text-3xl leading-[1.18] font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-5xl xl:text-[3.25rem]'
							id='hero-heading'
						>
							<span className='text-foreground block'>{hero.title}</span>
						</h1>
						<p className='mt-4 max-w-2xl text-xs leading-relaxed font-normal text-pretty md:text-sm lg:bg-transparent'>
							{hero?.description}
						</p>

						{/* CTAs */}
						<div className='flex w-full flex-col justify-center gap-3 pt-6 sm:w-auto sm:flex-row lg:justify-start'>
							<Button
								className='mx-auto max-w-[90%] rounded-full px-5'
								nativeButton={false}
								render={<Link href='/lapor' prefetch={true} scroll={true} />}
								size='xl'
								variant='default'
							>
								Buat Pengaduan
								<ArrowRightIcon className='h-4 w-4' />
							</Button>

							<ServiceButton className='mx-auto max-w-[90%] px-5' />
						</div>

						{/* Quick Search Bar */}
						<SearchSection />
						{/* Popular keyword pills */}
						<KeywordsPills />
					</div>

					{/* Right Column: Crisp Showcase Photograph of Lembata's Nature (5 Cols) */}
					<div className='col-span-5 hidden justify-center lg:flex'>
						<div className='group border-border/80 bg-card relative w-full max-w-lg overflow-hidden rounded-2xl border shadow-sm transition-all'>
							<img
								alt={hero.title}
								className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
								sizes='(max-width: 1024px) 100vw, 512px'
								src={imageSrc}
								srcSet={imageSrcSet}
							/>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};
