'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { SearchModal } from '../components/common/search-modal';

type SearchContextValue = {
	isOpen: boolean;
	openSearch: () => void;
	closeSearch: () => void;
	toggleSearch: () => void;
};

const SearchContext = createContext<SearchContextValue | null>(null);

export const SearchProvider = ({ children }: { children: React.ReactNode }) => {
	const [isOpen, setIsOpen] = useState(false);

	const openSearch = useCallback(() => setIsOpen(true), []);
	const closeSearch = useCallback(() => setIsOpen(false), []);
	const toggleSearch = useCallback(() => setIsOpen((prev) => !prev), []);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				setIsOpen((prev) => !prev);
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, []);

	const value = useMemo(
		() => ({ isOpen, openSearch, closeSearch, toggleSearch }),
		[isOpen, openSearch, closeSearch, toggleSearch]
	);

	return (
		<SearchContext.Provider value={value}>
			{children}
			<SearchModal onOpenChange={setIsOpen} open={isOpen} />
		</SearchContext.Provider>
	);
};

export const useSearchModal = () => {
	const context = useContext(SearchContext);
	if (!context) {
		throw new Error('useSearchModal must be used within a SearchProvider');
	}
	return context;
};
