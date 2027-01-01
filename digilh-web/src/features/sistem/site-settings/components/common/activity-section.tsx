import { ArrowRightIcon } from 'lucide-react';
import { cacheTag } from 'next/cache';

import { ProgramCard } from '@/features/layanan/program/components/common/program-card';
import { getProgramList } from '@/features/layanan/program/service';
import { Button } from '@/shared/components/ui/button';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { STATUS } from '@/shared/constants/status';

type ActivitySectionProps = {
	badge?: string;
	title?: string;
	description?: string;
	data?: unknown;
};

export const ActivitySection = async ({
	badge = 'Program & Kegiatan',
	title = 'Agenda & Program Unggulan',
	description = 'Fokus kebijakan strategis dalam pengelolaan persampahan, konservasi alam, dan edukasi pelestarian lingkungan.'
}: ActivitySectionProps = {}) => {
	'use cache';
	cacheTag('activity', 'program');
	const remoteData = await getProgramList({ status: STATUS.ACTIVE, limit: 3 }).catch(() => null);
	const items = remoteData?.items || [];

	const activeItems = items.length > 0 ? items : null;
	if (!activeItems) {
		return null;
	}
	return (
		<section
			aria-labelledby='activities-heading'
			className='border-border/40 bg-background w-full border-b py-14 md:py-20'
			id='activities'
		>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				<div className='mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end'>
					<div className='text-center md:text-left'>
						<Badge
							className='mb-2 rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
							variant='default'
						>
							{badge}
						</Badge>
						<h2
							className='text-foreground text-2xl font-bold tracking-tight sm:text-3xl'
							id='activities-heading'
						>
							{title}
						</h2>
						<p className='text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base'>{description}</p>
					</div>

					<div className='hidden md:block'>
						<Button
							className='border-border bg-card text-foreground hover:bg-accent font-semibold'
							nativeButton={false}
							render={<Link href='/program' prefetch={true} scroll />}
							size='sm'
							variant='outline'
						>
							<span>Lihat Semua Program</span>
							<ArrowRightIcon className='ml-1.5 size-4' />
						</Button>
					</div>
				</div>

				<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
					{activeItems.map((prog) => (
						<ProgramCard
							actionHref='/program'
							actionText='Pelajari Program'
							key={prog.slug || prog.id}
							program={prog}
							showAction={true}
						/>
					))}
				</div>

				<div className='mt-8 text-center md:hidden'>
					<Button
						className='w-full font-semibold'
						nativeButton={false}
						render={<Link href='/program' prefetch={true} scroll />}
						variant='outline'
					>
						<span>Lihat Semua Program</span>
						<ArrowRightIcon className='ml-1.5 size-4' />
					</Button>
				</div>
			</div>
		</section>
	);
};
