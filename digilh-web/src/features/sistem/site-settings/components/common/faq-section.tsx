import { cacheTag } from 'next/cache';

import { getFaqList } from '@/features/layanan/faq/service';
import type { FaqRow } from '@/features/layanan/faq/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { STATUS } from '@/shared/constants/status';
import { FaqAccordion, type FaqItem } from './faq-accordion';

// Data dummy bawaan sebagai fallback jika API belum menyediakan data
const DEFAULT_FAQ_DATA = {
	title: 'Pertanyaan yang Sering Diajukan',
	description:
		'Temukan jawaban cepat seputar tata cara pengaduan, izin lingkungan, dan operasional kebersihan.'
};

type FaqData = { title?: string; description?: string };

type FaqSectionProps = { badge?: string; title?: string; description?: string; data?: FaqData };

const populateData = (data: { items: FaqRow[] }): FaqItem[] | null => {
	if (!data?.items?.length) {
		return null;
	}
	return data.items?.map((item) => ({
		question: item.pertanyaan,
		answer: item.jawaban,
		id: item.id
	}));
};

export const FaqSection = async ({
	badge = 'Pusat Bantuan & Edukasi Publik',
	title,
	description,
	data = DEFAULT_FAQ_DATA
}: FaqSectionProps = {}) => {
	'use cache';
	cacheTag('faq');

	const faqItems = await getFaqList({ status: STATUS.ACTIVE, limit: 5 })
		.then(populateData)
		.catch(() => null);
	if (!faqItems) {
		return null;
	}

	const activeTitle = title || data.title || DEFAULT_FAQ_DATA.title;
	const activeDescription = description || data.description || DEFAULT_FAQ_DATA.description;
	if (!faqItems) {
		return null;
	}
	return (
		<section
			aria-labelledby='faq-heading'
			className='border-border/40 bg-muted/15 w-full border-b py-14 md:py-20'
			id='faq'
		>
			<div className='layout-content mx-auto max-w-3xl px-4 sm:px-6'>
				<div className='mb-10 text-center'>
					<Badge
						className='mb-2 rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
						variant='default'
					>
						{badge}
					</Badge>
					<h2 className='text-foreground text-2xl font-bold tracking-tight sm:text-3xl' id='faq-heading'>
						{activeTitle}
					</h2>
					<p className='text-muted-foreground mt-2 text-sm sm:text-base'>{activeDescription}</p>
				</div>

				<FaqAccordion items={faqItems} />
			</div>
		</section>
	);
};
