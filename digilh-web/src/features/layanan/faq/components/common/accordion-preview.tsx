'use client';

import { ChevronDownIcon, HelpCircleIcon } from 'lucide-react';
import { useState } from 'react';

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
	const [isOpen, setIsOpen] = useState(true);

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

			<div className='border-border/70 bg-card overflow-hidden rounded-xl border shadow-xs transition-all'>
				<button
					aria-expanded={isOpen}
					className='hover:bg-muted/40 flex w-full items-start justify-between gap-3 p-4 text-left transition-colors focus:outline-none'
					onClick={() => setIsOpen(!isOpen)}
					type='button'
				>
					<div className='flex items-start gap-2.5'>
						<div className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'>
							<HelpCircleIcon className='h-3.5 w-3.5' />
						</div>
						<span className='text-foreground text-sm leading-snug font-semibold sm:text-base'>
							{question}
						</span>
					</div>
					<div
						className={`border-border/60 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 ${
							isOpen
								? 'rotate-180 bg-emerald-800 text-white dark:bg-emerald-700'
								: 'bg-muted text-muted-foreground'
						}`}
					>
						<ChevronDownIcon className='h-3.5 w-3.5' />
					</div>
				</button>

				<div
					className={`grid transition-all duration-200 ease-in-out ${
						isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
					}`}
				>
					<div className='text-muted-foreground overflow-hidden px-4 pt-0 pb-4 text-xs leading-relaxed sm:text-sm'>
						<div className='border-border/60 border-t pt-3 whitespace-pre-line'>{answer}</div>
					</div>
				</div>
			</div>

			<p className='text-muted-foreground text-center text-[11px]'>
				Simulasi tampilan accordion FAQ pada Landing Page publik
			</p>
		</div>
	);
};
