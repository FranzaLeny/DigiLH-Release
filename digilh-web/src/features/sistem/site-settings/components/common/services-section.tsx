import { cacheTag } from 'next/cache';

import { getLayananPublikList } from '@/features/layanan/layanan-publik/service';
import type { LayananPublikListItem } from '@/features/layanan/layanan-publik/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { STATUS } from '@/shared/constants/status';
import { ServicesInteractiveList } from './services-interactive-list';

export type ServiceItem = LayananPublikListItem;

type ServicesSectionProps = { badge?: string; title?: string; description?: string };

export const ServicesSection = async ({
	badge = 'Katalog Layanan Publik',
	title = 'Layanan Masyarakat & Perizinan Lingkungan',
	description = 'Standar pelayanan terpadu perizinan lingkungan, persampahan, dan pengujian mutu lingkungan.'
}: ServicesSectionProps = {}) => {
	'use cache';
	cacheTag('services', 'layanan_publik');

	const remoteData = await getLayananPublikList({ status: STATUS.ACTIVE, limit: 6 }).catch(
		() => null
	);
	const items = remoteData?.items || [];
	if (items.length === 0) {
		return null;
	}
	return (
		<section
			aria-labelledby='services-heading'
			className='border-border/40 bg-muted/15 w-full scroll-mt-20 border-b py-14 md:py-20'
			id='services'
		>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				<div className='mb-10 text-center md:text-left'>
					<Badge
						className='mb-2 rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
						variant='default'
					>
						{badge}
					</Badge>
					<h2
						className='text-foreground text-2xl font-bold tracking-tight sm:text-3xl'
						id='services-heading'
					>
						{title}
					</h2>
					<p className='text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base'>{description}</p>
				</div>

				<ServicesInteractiveList items={items} />
			</div>
		</section>
	);
};
