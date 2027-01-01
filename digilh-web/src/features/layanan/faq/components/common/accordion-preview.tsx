'use client';

import { HelpCircleIcon } from 'lucide-react';

import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger
} from '@/shared/components/ui/shadcn/accordion';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { StatusBadge } from '@/shared/components/ui/status';

type FaqAccordionPreviewProps = {
	data?: {
		pertanyaan?: string;
		jawaban?: string;
		kategori?: string | null;
		urutan?: number | null;
		status?: number;
	};
};

export const FaqAccordionPreview = ({ data }: FaqAccordionPreviewProps) => {
	const question = data?.pertanyaan?.trim() || 'Pertanyaan FAQ belum diisi...';
	const answer =
		data?.jawaban?.trim() ||
		'Uraian jawaban FAQ akan tampil di sini saat pengunjung mengeklik pertanyaan.';
	const category = data?.kategori?.trim() || 'Umum';
	const urutan = data?.urutan ?? 0;
	const status = data?.status;

	return (
		<div className='border-border/70 bg-muted/20 flex flex-col gap-3 rounded-2xl border p-4'>
			<div className='border-border/50 flex items-center justify-between gap-2 border-b pb-2 text-xs'>
				<div className='flex items-center gap-2'>
					<Badge variant='outline'>{category}</Badge>
					<span className='text-muted-foreground font-mono text-xs'>Urutan: #{urutan}</span>
				</div>
				{typeof status === 'number' && <StatusBadge status={status} />}
			</div>

			<Accordion defaultValue={['preview']}>
				<AccordionItem
					className='border-border/70 bg-card overflow-hidden rounded-xl border shadow-xs'
					value='preview'
				>
					<AccordionTrigger className='hover:bg-muted/40 items-center gap-3 p-4 text-left hover:no-underline'>
						<div className='flex items-start gap-2.5'>
							<div className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'>
								<HelpCircleIcon className='h-3.5 w-3.5' />
							</div>
							<span className='text-foreground text-sm leading-snug font-semibold sm:text-base'>
								{question}
							</span>
						</div>
					</AccordionTrigger>
					<AccordionContent className='text-muted-foreground px-4 pt-0 pb-4 text-xs leading-relaxed sm:text-sm'>
						<div className='border-border/60 border-t pt-3 whitespace-pre-line'>{answer}</div>
					</AccordionContent>
				</AccordionItem>
			</Accordion>

			<p className='text-muted-foreground text-center text-[11px]'>
				Simulasi tampilan accordion FAQ pada Landing Page publik
			</p>
		</div>
	);
};
