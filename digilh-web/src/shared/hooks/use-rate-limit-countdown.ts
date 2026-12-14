'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type UseRateLimitCountdownOptions = { storageKey?: string; onExpire?: () => void };

const readStoredUntil = (storageKey?: string): number | null => {
	if (!storageKey || typeof window === 'undefined') return null;
	try {
		const raw = window.sessionStorage.getItem(storageKey);
		if (!raw) return null;
		const parsed = Number(raw);
		if (!Number.isFinite(parsed) || parsed <= Date.now()) {
			window.sessionStorage.removeItem(storageKey);
			return null;
		}
		return parsed;
	} catch {
		return null;
	}
};

const writeStoredUntil = (storageKey: string | undefined, value: number | null): void => {
	if (!storageKey || typeof window === 'undefined') return;
	try {
		if (value === null) {
			window.sessionStorage.removeItem(storageKey);
		} else {
			window.sessionStorage.setItem(storageKey, String(value));
		}
	} catch {
		// Abaikan jika sessionStorage tidak tersedia (misal mode privat ketat)
	}
};

const getRemainingSeconds = (targetMs: number | null): number => {
	if (targetMs === null) return 0;
	return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
};

export const useRateLimitCountdown = ({
	storageKey,
	onExpire
}: UseRateLimitCountdownOptions = {}) => {
	const [retryUntilMs, setRetryUntilMs] = useState<number | null>(null);
	const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
	const onExpireRef = useRef(onExpire);

	useEffect(() => {
		onExpireRef.current = onExpire;
	}, [onExpire]);

	useEffect(() => {
		const stored = readStoredUntil(storageKey);
		if (stored !== null) {
			setRetryUntilMs(stored);
			setRemainingSeconds(getRemainingSeconds(stored));
		}
	}, [storageKey]);

	const clearCountdown = useCallback(() => {
		setRetryUntilMs(null);
		setRemainingSeconds(0);
		writeStoredUntil(storageKey, null);
	}, [storageKey]);

	const startCountdown = useCallback(
		(seconds: number) => {
			const safeSeconds = Math.max(1, Math.ceil(seconds));
			const untilMs = Date.now() + safeSeconds * 1000;
			setRetryUntilMs(untilMs);
			setRemainingSeconds(safeSeconds);
			writeStoredUntil(storageKey, untilMs);
		},
		[storageKey]
	);

	useEffect(() => {
		if (retryUntilMs === null) return;

		const sync = () => {
			const remaining = getRemainingSeconds(retryUntilMs);
			setRemainingSeconds(remaining);
			if (remaining <= 0) {
				setRetryUntilMs(null);
				writeStoredUntil(storageKey, null);
				onExpireRef.current?.();
			}
		};

		sync();
		const timerId = window.setInterval(sync, 500);
		const handleVisibility = () => {
			if (document.visibilityState === 'visible') {
				sync();
			}
		};
		document.addEventListener('visibilitychange', handleVisibility);

		return () => {
			window.clearInterval(timerId);
			document.removeEventListener('visibilitychange', handleVisibility);
		};
	}, [retryUntilMs, storageKey]);

	return {
		remainingSeconds,
		isRateLimited: remainingSeconds > 0,
		retryUntilMs,
		startCountdown,
		clearCountdown
	};
};
