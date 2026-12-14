'use client';

import { useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';

type UseFormDraftOptions<T> = {
	storageKey: string;
	isDirty: boolean;
	values: T;
	reset: (values: T) => void;
	enabled?: boolean;
	debounceMs?: number;
};

export const useFormDraft = <T>({
	storageKey,
	isDirty,
	values,
	reset,
	enabled = true,
	debounceMs = 500
}: UseFormDraftOptions<T>) => {
	const hasRestoredRef = useRef(false);

	// Restore draft on mount if available
	useEffect(() => {
		if (!enabled || hasRestoredRef.current) return;
		hasRestoredRef.current = true;

		if (typeof window === 'undefined') return;

		try {
			const saved = window.sessionStorage.getItem(storageKey);
			if (saved) {
				const parsed = JSON.parse(saved) as T;
				if (parsed && typeof parsed === 'object') {
					reset(parsed);
					toast.info('Draft input dipulihkan dari sesi sebelumnya.');
				}
			}
		} catch {
			try {
				window.sessionStorage.removeItem(storageKey);
			} catch {}
		}
	}, [enabled, storageKey, reset]);

	// Auto-save draft when form has changes (isDirty)
	useEffect(() => {
		if (!enabled || !isDirty || typeof window === 'undefined') return;

		const timer = setTimeout(() => {
			try {
				window.sessionStorage.setItem(storageKey, JSON.stringify(values));
			} catch {}
		}, debounceMs);

		return () => clearTimeout(timer);
	}, [enabled, isDirty, values, storageKey, debounceMs]);

	// Clear draft helper
	const clearDraft = useCallback(() => {
		if (typeof window === 'undefined') return;
		try {
			window.sessionStorage.removeItem(storageKey);
		} catch {}
	}, [storageKey]);

	return { clearDraft };
};
