import { cacheTag } from 'next/cache';

import { IndicatorCard } from '@/features/layanan/kinerja/components/common/indicator-card';
import { getKinerjaList } from '@/features/layanan/kinerja/service';
import type { KinerjaRow } from '@/features/layanan/kinerja/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { STATUS } from '@/shared/constants/status';

type StatsSectionProps = { badge?: string; title?: string; description?: string; data?: unknown };

const poulateDate = (data: { items: KinerjaRow[] }) => {
	if (!data?.items?.length) {
		return null;
	}
	return data?.items?.map((item) => ({
		id: item.id,
		kode: item.kode || item.id,
		judul: item.judul,
		deskripsi: item.deskripsi,
		nilai: item.nilai,
		nilaiNumerik: item.nilaiNumerik ?? null,
		satuan: item.satuan,
		statusLabel: item.statusLabel,
		statusColor: item.statusColor,
		periode: item.periode,
		sumberData: item.sumberData || 'Pemerintah Daerah'
	}));
};

export const StatsSection = async ({
	badge = 'Transparansi Kinerja Lingkungan',
	title = 'Lingkungan Hidup dalam Data',
	description = 'Pemantauan berkala indikator kinerja mutu lingkungan hidup, kebersihan udara, dan pengelolaan persampahan.'
}: StatsSectionProps = {}) => {
	'use cache';
	cacheTag('stats', 'kinerja');
	const statsItems = await getKinerjaList({ status: STATUS.ACTIVE, limit: 4 })
		.then(poulateDate)
		.catch(() => null);

	if (!statsItems) {
		return null;
	}

	return (
		<section
			aria-labelledby='stats-heading'
			className='border-border/40 bg-muted/15 w-full border-b py-12 md:py-16'
			id='data-lingkungan'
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
						id='stats-heading'
					>
						{title}
					</h2>
					<p className='text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base'>{description}</p>
				</div>

				<div className='flex flex-wrap gap-5 *:min-w-xs *:flex-1'>
					{statsItems?.map((indicator) => (
						<IndicatorCard indicator={indicator} key={indicator.id} />
					))}
				</div>
			</div>
		</section>
	);
};
