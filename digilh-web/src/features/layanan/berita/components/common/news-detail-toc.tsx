import { ListTreeIcon } from 'lucide-react';

import { cn } from '@/shared/utils/css';
import type { TocItem } from '../../utils';

type NewsDetailTocProps = { tocItems: TocItem[]; variant: 'mobile' | 'desktop' };

export const NewsDetailToc = ({ tocItems, variant }: NewsDetailTocProps) => {
	if (tocItems.length === 0) return null;

	if (variant === 'mobile') {
		return (
			<div className='border-border/80 bg-muted/25 mb-8 rounded-xl border p-4 lg:hidden print:hidden'>
				<div className='text-foreground mb-2.5 flex items-center gap-2 text-xs font-bold tracking-wide uppercase'>
					<ListTreeIcon className='size-4 text-emerald-700 dark:text-emerald-400' />
					<span>Daftar Isi Artikel</span>
				</div>
				<nav aria-label='Daftar isi artikel'>
					<ul className='space-y-1.5 text-xs'>
						{tocItems.map((item) => (
							<li
								className={cn(
									item.level === 3 && 'pl-3',
									'text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400'
								)}
								key={item.id}
							>
								<a className='block py-0.5 transition-colors' href={`#${item.id}`}>
									• {item.text}
								</a>
							</li>
						))}
					</ul>
				</nav>
			</div>
		);
	}

	return (
		<div className='border-border/80 bg-card rounded-2xl border p-5 shadow-2xs'>
			<div className='border-border/60 mb-3.5 flex items-center gap-2 border-b pb-3'>
				<ListTreeIcon className='size-4 text-emerald-700 dark:text-emerald-400' />
				<h2 className='text-foreground text-sm font-bold tracking-tight'>Navigasi Pokok Bahasan</h2>
			</div>
			<nav aria-label='Daftar isi samping'>
				<ul className='space-y-2 text-xs'>
					{tocItems.map((item) => (
						<li key={item.id}>
							<a
								className={cn(
									'text-muted-foreground block border-l-2 border-transparent py-1 pl-3 leading-snug transition-colors hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-400',
									item.level === 3 && 'ml-3 text-[11px]'
								)}
								href={`#${item.id}`}
							>
								{item.text}
							</a>
						</li>
					))}
				</ul>
			</nav>
		</div>
	);
};
