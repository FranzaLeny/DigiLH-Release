import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Combobox } from '@/shared/components/ui/shadcn/combobox';
import { debounce } from '@/shared/utils/debounce';

type ComboboxInputValueChangeHandler = NonNullable<
	React.ComponentProps<typeof Combobox>['onInputValueChange']
>;
type ComboboxOpenChangeHandler = NonNullable<React.ComponentProps<typeof Combobox>['onOpenChange']>;

export type UseComboboxAsyncSearchOptions = {
	totalPages?: number;
	resetKey?: string;
	delay?: number;
	onInputValueChange?: ComboboxInputValueChangeHandler;
	onOpenChange?: ComboboxOpenChangeHandler;
};

/**
 * Mengelola mode hybrid client-side / server-side search pada komponen Combobox.
 * Aktif menggunakan server search saat `meta.totalPages > 1` atau terdapat kata kunci aktif.
 */
export const useComboboxAsyncSearch = (options: UseComboboxAsyncSearchOptions) => {
	const { totalPages, resetKey, delay = 400, onInputValueChange, onOpenChange } = options;

	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [hasMultiplePages, setHasMultiplePages] = useState((totalPages || 1) > 1);

	const debouncedSetSearch = useMemo(
		() =>
			debounce((val: string) => {
				setDebouncedSearch(val);
			}, delay),
		[delay]
	);

	useEffect(() => {
		return () => {
			debouncedSetSearch.cancel();
		};
	}, [debouncedSetSearch]);

	useEffect(() => {
		if ((totalPages || 1) > 1) {
			setHasMultiplePages(true);
		}
	}, [totalPages]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: reset search state when params key changes
	useEffect(() => {
		setHasMultiplePages((totalPages || 1) > 1);
		setDebouncedSearch('');
		debouncedSetSearch.cancel();
	}, [resetKey, debouncedSetSearch]);

	const trimmedSearch = debouncedSearch.trim();
	const isAsyncSearch = (totalPages || 1) > 1 || hasMultiplePages || !!trimmedSearch;

	const handleInputValueChange = useCallback<ComboboxInputValueChangeHandler>(
		(val, event) => {
			if (event?.reason === 'item-press') return;
			debouncedSetSearch(val);
			onInputValueChange?.(val, event);
		},
		[debouncedSetSearch, onInputValueChange]
	);

	const handleOpenChange = useCallback<ComboboxOpenChangeHandler>(
		(nextOpen, event) => {
			onOpenChange?.(nextOpen, event);
			if (!nextOpen) {
				setDebouncedSearch('');
				debouncedSetSearch.cancel();
			}
		},
		[debouncedSetSearch, onOpenChange]
	);

	return {
		search: trimmedSearch || undefined,
		isAsyncSearch,
		handleInputValueChange,
		handleOpenChange
	};
};

/**
 * Menggabungkan item terpilih ke daftar item agar tetap tampil meski berada di halaman lain atau berstatus non-aktif.
 */
export const mergeSelectedItems = <T>({
	items,
	selected,
	isEqual
}: {
	items: readonly T[];
	selected: T | T[] | null | undefined;
	isEqual: (a: T, b: T) => boolean;
}): T[] => {
	const result = [...items];
	if (!selected) return result;

	if (Array.isArray(selected)) {
		for (const item of selected) {
			if (!result.some((existing) => isEqual(existing, item))) {
				result.push(item);
			}
		}
	} else if (!result.some((existing) => isEqual(existing, selected))) {
		result.push(selected);
	}

	return result;
};
