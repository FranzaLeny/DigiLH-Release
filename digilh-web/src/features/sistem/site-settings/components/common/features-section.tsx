import { cacheTag } from 'next/cache';

import { getServerOrganisasi } from '@/features/sistem/organisasi/server';
import type { SubOrganisasiRow } from '@/features/sistem/organisasi/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { FeatureCard } from './feature-card';

type FeaturesSectionProps = {
	subOrganisasi?: SubOrganisasiRow[];
	badge?: string;
	title?: string;
	description?: string;
};
type FeaturesData = { title: string; description: string; id: string; info?: string | null };
const populateData = (data: { subOrganisasi?: SubOrganisasiRow[] }): FeaturesData[] | null => {
	if (!data?.subOrganisasi?.length) return null;
	return data.subOrganisasi?.map((d) => ({
		description: d.tugas || d.nama,
		title: d.nama,
		id: d.id,
		info: d.namaKepala
	}));
};

export const FeaturesSection = async ({
	badge = 'Struktur Organisasi Pelayanan',
	title = 'Bidang Teknis & Tata Kelola Lingkungan',
	description
}: FeaturesSectionProps) => {
	'use cache';
	cacheTag('features', 'organisasi');
	const items = await getServerOrganisasi().then(populateData);
	if (!items) {
		return null;
	}

	return (
		<section
			aria-labelledby='features-heading'
			className='border-border/40 bg-background w-full border-b py-14 md:py-20'
			id='features'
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
						id='features-heading'
					>
						{title}
					</h2>
					{description && (
						<p className='text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base'>{description}</p>
					)}
				</div>
				<div className='flex flex-wrap gap-5 *:min-w-xs *:flex-1'>
					{items.map((sub) => {
						return (
							<FeatureCard
								description={sub.description}
								info={sub.info}
								key={sub.id || sub.title}
								title={sub.title}
							/>
						);
					})}
				</div>
			</div>
		</section>
	);
};
