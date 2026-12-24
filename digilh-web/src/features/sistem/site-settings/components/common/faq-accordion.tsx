'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';

export type FaqItem = { question: string; answer: string; id: string };

export const FaqAccordion = ({ items }: { items: FaqItem[] }) => {
	const [openIndex, setOpenIndex] = useState<number | null>(0);

	const toggleItem = (index: number) => {
		setOpenIndex(openIndex === index ? null : index);
	};

	return (
		<div className='space-y-3'>
			{items.map((item, index) => {
				const isOpen = openIndex === index;

				return (
					<div
						className='border-border/70 bg-card overflow-hidden rounded-xl border transition-all duration-200'
						key={item.id || item.question}
					>
						<button
							aria-controls={`faq-answer-${index}`}
							aria-expanded={isOpen}
							className='hover:bg-muted/40 flex w-full items-center justify-between gap-4 p-5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700'
							onClick={() => toggleItem(index)}
							type='button'
						>
							<span className='text-foreground text-sm font-bold sm:text-base'>{item.question}</span>
							<div
								className={`border-border/60 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 ${
									isOpen
										? 'rotate-180 bg-emerald-800 text-white dark:bg-emerald-700'
										: 'bg-muted text-muted-foreground'
								}`}
							>
								<ChevronDownIcon className='h-4 w-4' />
							</div>
						</button>

						<div
							className={`grid transition-all duration-300 ease-in-out ${
								isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
							}`}
							id={`faq-answer-${index}`}
						>
							<div className='text-muted-foreground overflow-hidden px-5 pt-1 pb-5 text-xs leading-relaxed sm:text-sm'>
								<div className='border-border/60 border-t pt-3'>{item.answer}</div>
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
};
