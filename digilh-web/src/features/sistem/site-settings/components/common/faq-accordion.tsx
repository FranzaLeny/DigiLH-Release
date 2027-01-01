'use client';

import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger
} from '@/shared/components/ui/shadcn/accordion';

export type FaqItem = { question: string; answer: string; id: string };

export const FaqAccordion = ({ items }: { items: FaqItem[] }) => {
	const firstValue = items[0] ? items[0].id || items[0].question : undefined;

	return (
		<Accordion className='space-y-3' defaultValue={firstValue ? [firstValue] : []}>
			{items.map((item) => {
				const value = item.id || item.question;

				return (
					<AccordionItem
						className='border-border/70 bg-card overflow-hidden rounded-xl border transition-all duration-200'
						key={value}
						value={value}
					>
						<AccordionTrigger className='text-foreground hover:bg-muted/40 items-center gap-4 p-5 text-sm font-bold hover:no-underline sm:text-base'>
							{item.question}
						</AccordionTrigger>
						<AccordionContent className='text-muted-foreground px-5 pt-1 pb-5 text-xs leading-relaxed sm:text-sm'>
							<div className='border-border/60 border-t pt-3'>{item.answer}</div>
						</AccordionContent>
					</AccordionItem>
				);
			})}
		</Accordion>
	);
};
