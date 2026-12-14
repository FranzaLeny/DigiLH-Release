'use client';
import { ClockIcon, HistoryIcon, SearchIcon, Trash2Icon, XIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
	const listRef = useRef<HTMLDivElement>(null);

	const [query, setQuery] = useState('');
	const [activeIndex, setActiveIndex] = useState(0);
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

	// Flat list of visible items for keyboard navigation
	const flatItems = useMemo(() => {
		const list: SearchMenuItem[] = [];
		for (const group of groups) {
			list.push(...group.items);
		}
		return list;
	}, [groups]);

	// Reset activeIndex when query or results change
	// biome-ignore lint/correctness/useExhaustiveDependencies: <query>
	useEffect(() => {
		setActiveIndex(0);
	}, [query]);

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

	// Keyboard navigation
	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLInputElement>) => {
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				if (flatItems.length === 0) return;
				setActiveIndex((prev) => (prev + 1) % flatItems.length);
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				if (flatItems.length === 0) return;
				setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
			} else if (e.key === 'Enter') {
				e.preventDefault();
				if (flatItems.length > 0 && flatItems[activeIndex]) {
					handleSelect(flatItems[activeIndex]);
				}
			} else if (e.key === 'Escape') {
				e.preventDefault();
				if (query) {
					setQuery('');
				} else if (onClose) {
					onClose();
				}
			}
		},
		[activeIndex, flatItems, handleSelect, onClose, query]
	);

	// Auto-scroll selected item into view
	// biome-ignore lint/correctness/useExhaustiveDependencies: <scroll on activeIndex change>
	useEffect(() => {
		if (!listRef.current) return;
		const activeEl = listRef.current.querySelector<HTMLElement>(
			'[role="option"][tabindex="-1"].bg-primary\\/10'
		);
		if (activeEl) {
			activeEl.scrollIntoView({ block: 'nearest' });
		}
	}, [activeIndex]);

	// Focus input on mount
	useEffect(() => {
		inputRef.current?.focus();
	}, []);

	let cumulativeIndex = -1;

	return (
		<div className='bg-background flex flex-col overflow-hidden'>
			{/* Search Input Bar */}
			<div className='flex items-center gap-3 border-b px-4 py-3'>
				<SearchIcon className='text-muted-foreground size-5 shrink-0' />
				<input
					className='text-foreground placeholder:text-muted-foreground/70 w-full bg-transparent text-sm font-medium focus:outline-none'
					onChange={(e) => setQuery(e.target.value)}
					onKeyDown={handleKeyDown}
					placeholder='Cari menu, fitur, atau halaman (misal: presensi, rka, pegawai)...'
					ref={inputRef}
					type='text'
					value={query}
				/>
				{query && (
					<button
						className='text-muted-foreground hover:bg-muted hover:text-foreground flex size-6 shrink-0 items-center justify-center rounded-full transition-colors'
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
			<div
				className='max-h-[50vh] min-h-[160px] overflow-y-auto px-2 py-3'
				ref={listRef}
				role='listbox'
			>
				{flatItems.length === 0 ? (
					<SearchEmpty query={query} />
				) : (
					groups.map((group) => (
						<div className='mb-3 last:mb-0' key={group.sectionLabel}>
							<div className='text-muted-foreground px-3 py-1 text-[11px] font-semibold tracking-wider uppercase'>
								{group.sectionLabel}
							</div>
							<div className='flex flex-col gap-0.5'>
								{group.items.map((item) => {
									cumulativeIndex += 1;
									const currentIndex = cumulativeIndex;
									const isActive = currentIndex === activeIndex;

									return (
										<SearchItem
											isActive={isActive}
											item={item}
											key={item.id}
											onMouseEnter={() => setActiveIndex(currentIndex)}
											onSelect={handleSelect}
											query={query}
										/>
									);
								})}
							</div>
						</div>
					))
				)}
			</div>

			{/* Footer Shortcut Instructions */}
			<SearchFooter />
		</div>
	);
};
