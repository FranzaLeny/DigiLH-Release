'use client';

import { SearchIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useSearchModal } from '@/features/sistem/search/providers/search-provider';
import { Kbd } from '@/shared/components/ui/shadcn/kbd';
import { SidebarTrigger } from '@/shared/components/ui/shadcn/sidebar';
import { cn } from '@/shared/utils/css';
import { ModeToggle } from './mode-toggle';
import { UserDropdown } from './user-dropdown';

export const AppHeader = ({ className, style }: React.ComponentProps<'header'>) => {
	const [title, setTitle] = useState('');
	const pathName = usePathname();
	const { openSearch } = useSearchModal();
	const shouldReduceMotion = useReducedMotion();

	// biome-ignore lint/correctness/useExhaustiveDependencies: <pathName>
	useEffect(() => {
		const updateTitle = () => {
			const docTitle = document?.title;
			const [mainTitle, template] = (docTitle || '').split('|');
			const titleTrimmed = mainTitle?.trim() || template?.trim() || '';
			if (!titleTrimmed) return;
			setTitle((prev) => (prev === titleTrimmed ? prev : titleTrimmed));
		};

		updateTitle();
		const rafId = requestAnimationFrame(updateTitle);

		if (!document.head) {
			return () => cancelAnimationFrame(rafId);
		}

		const observer = new MutationObserver(updateTitle);
		observer.observe(document.head, { childList: true, characterData: true, subtree: true });
		return () => {
			cancelAnimationFrame(rafId);
			observer.disconnect();
		};
	}, [pathName]);

	return (
		<header
			className={cn(
				'bg-sidebar text-sidebar-foreground sticky top-0 right-0 left-0 z-50 flex h-13 shrink-0 items-center justify-between gap-2 p-3 px-3 shadow-xs backdrop-blur transition-[width,height] ease-linear print:hidden',
				className
			)}
			style={style}
		>
			<div className='flex min-w-0 grow items-center gap-2 overflow-hidden'>
				<SidebarTrigger />
				<AnimatePresence initial={false} mode='wait'>
					{title && (
						<motion.h1
							animate={{ opacity: 1, y: 0 }}
							className='min-w-0 truncate text-lg font-medium'
							exit={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
							initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
							key={title}
							transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: 'easeOut' }}
						>
							{title}
						</motion.h1>
					)}
				</AnimatePresence>
			</div>
			<div className='flex shrink-0 items-center gap-2'>
				<button
					aria-label='Cari menu atau fitur'
					className='border-border/70 bg-muted/40 text-muted-foreground hover:border-border hover:bg-muted/80 hover:text-foreground relative hidden items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors sm:flex'
					onClick={openSearch}
					type='button'
				>
					<SearchIcon className='size-3.5' />
					<span>Cari menu...</span>
					<Kbd className='bg-background ml-2 border font-mono text-[10px] shadow-xs'>Ctrl K</Kbd>
				</button>
				<button
					aria-label='Cari menu atau fitur'
					className='text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 items-center justify-center rounded-full transition-colors sm:hidden'
					onClick={openSearch}
					type='button'
				>
					<SearchIcon className='size-4' />
				</button>
				<ModeToggle className='size-8 rounded-full' />
				<UserDropdown />
			</div>
		</header>
	);
};
