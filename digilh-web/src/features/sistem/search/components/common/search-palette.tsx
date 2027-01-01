'use client';

import { ClockIcon, HistoryIcon, Trash2Icon, XIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
	Command,
	CommandGroup,
	CommandInput,
	CommandList
} from '@/shared/components/ui/shadcn/command';
import { MAX_RECENT_SEARCHES, RECENT_SEARCHES_STORAGE_KEY } from '../../constants';
import type { RecentSearchItem, SearchMenuItem } from '../../types';
import { filterAndGroupMenuItems } from '../../utils/search-matcher';
import { SearchEmpty } from './search-empty';
import { SearchFooter } from './search-footer';
import { SearchItem } from './search-item';

type SearchPaletteProps = { items: SearchMenuItem[]; onClose?: (route?: string) => void };

export const SearchPalette = ({ items, onClose }: SearchPaletteProps) => {
	const router = useRouter();
	const inputRef = useRef<HTMLInputElement>(null);

	const [query, setQuery] = useState('');
	const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>([]);

	// Load recent searches from localStorage
	useEffect(() => {
		try {
			const saved = localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY);
			if (saved) {
				const parsed = JSON.parse(saved) as RecentSearchItem[];
				if (Array.isArray(parsed)) {
					setRecentSearches(parsed.slice(0, MAX_RECENT_SEARCHES));
				}
			}
		} catch {
			// Ignore localStorage parse errors
		}
	}, []);

	// Save recent search helper
	const saveRecentSearch = useCallback((item: SearchMenuItem) => {
		try {
			const newItem: RecentSearchItem = {
				id: item.url,
				title: item.title,
				url: item.url,
				sectionLabel: item.sectionLabel,
				timestamp: Date.now()
			};
			setRecentSearches((prev) => {
				const filtered = prev.filter((r) => r.url !== item.url);
				const updated = [newItem, ...filtered].slice(0, MAX_RECENT_SEARCHES);
				localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(updated));
				return updated;
			});
		} catch {
			// Ignore localStorage write errors
		}
	}, []);

	const clearRecentSearches = useCallback(() => {
		try {
			localStorage.removeItem(RECENT_SEARCHES_STORAGE_KEY);
			setRecentSearches([]);
		} catch {
			// Ignore
		}
	}, []);

	// Filtered grouped items
	const groups = useMemo(() => {
		return filterAndGroupMenuItems(items, query);
	}, [items, query]);

	const allowedRecentSearches = useMemo(
		() => recentSearches.filter((r) => items.some((i) => i.url === r.url)),
		[recentSearches, items]
	);

	// Handle selection
	const handleSelect = useCallback(
		(item: SearchMenuItem) => {
			saveRecentSearch(item);
			if (onClose) {
				onClose(item.url);
			} else {
				router.push(item.url);
			}
		},
		[onClose, router, saveRecentSearch]
	);

	const handleInputKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLInputElement>) => {
			if (e.key === 'Escape' && query) {
				e.preventDefault();
				e.stopPropagation();
				setQuery('');
			}
		},
		[query]
	);

	// Focus input on mount
	useEffect(() => {
		inputRef.current?.focus();
	}, []);

	const hasResults = groups.some((group) => group.items.length > 0);

	return (
		<Command className='bg-background rounded-none! p-0' shouldFilter={false}>
			{/* Search Input Bar */}
			<div className='relative border-b px-3 py-2'>
				<CommandInput
					className={query ? 'pr-8' : undefined}
					onKeyDown={handleInputKeyDown}
					onValueChange={setQuery}
					placeholder='Cari menu, fitur, atau halaman (misal: presensi, rka, pegawai)...'
					ref={inputRef}
					value={query}
				/>
				{query && (
					<button
						aria-label='Hapus kata kunci'
						className='text-muted-foreground hover:bg-muted hover:text-foreground absolute top-[calc(50%+2px)] right-5 flex size-6 shrink-0 -translate-y-1/2 items-center justify-center rounded-full transition-colors'
						onClick={() => {
							setQuery('');
							inputRef.current?.focus();
						}}
						type='button'
					>
						<XIcon className='size-3.5' />
					</button>
				)}
			</div>

			{/* Recent Searches Pills (when query is empty) */}
			{!query && allowedRecentSearches.length > 0 && (
				<div className='bg-muted/20 border-b px-4 py-2.5'>
					<div className='mb-1.5 flex items-center justify-between'>
						<span className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium'>
							<ClockIcon className='size-3.5' />
							Terakhir Dicari
						</span>
						<button
							className='text-muted-foreground hover:text-destructive flex items-center gap-1 text-[11px] transition-colors'
							onClick={clearRecentSearches}
							type='button'
						>
							<Trash2Icon className='size-3' />
							Hapus Riwayat
						</button>
					</div>
					<div className='flex flex-wrap gap-1.5'>
						{allowedRecentSearches.map((recent) => (
							<button
								className='bg-background text-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition-colors'
								key={recent.url}
								onClick={() => {
									const found = items.find((it) => it.url === recent.url);
									if (found) {
										handleSelect(found);
									}
								}}
								type='button'
							>
								<HistoryIcon className='text-muted-foreground size-3' />
								<span>{recent.title}</span>
							</button>
						))}
					</div>
				</div>
			)}

			{/* Suggestions / Results List */}
			<CommandList className='max-h-[50vh] min-h-[160px] px-2 py-2'>
				{!hasResults ? (
					<SearchEmpty query={query} />
				) : (
					groups.map((group) => (
						<CommandGroup heading={group.sectionLabel} key={group.sectionLabel}>
							{group.items.map((item) => (
								<SearchItem item={item} key={item.id} onSelect={handleSelect} query={query} />
							))}
						</CommandGroup>
					))
				)}
			</CommandList>

			{/* Footer Shortcut Instructions */}
			<SearchFooter />
		</Command>
	);
};
