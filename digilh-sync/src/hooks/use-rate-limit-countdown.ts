import { useCallback, useEffect, useRef, useState } from 'react';

interface UseRateLimitCountdownOptions {
	storageKey?: string;
	onExpire?: () => void;
}

const readStoredUntil = (storageKey?: string): number | null => {
	if (!storageKey) return null;
	try {
		const raw = window.localStorage.getItem(storageKey);
		if (!raw) return null;
		const parsed = Number(raw);
		if (!Number.isFinite(parsed) || parsed <= Date.now()) {
			window.localStorage.removeItem(storageKey);
			return null;
		}
		return parsed;
	} catch {
		return null;
	}
};

const writeStoredUntil = (storageKey: string | undefined, value: number | null): void => {
	if (!storageKey) return;
	try {
		if (value === null) {
			window.localStorage.removeItem(storageKey);
		} else {
			window.localStorage.setItem(storageKey, String(value));
		}
	} catch {
		// Abaikan jika localStorage tidak tersedia
	}
};

const getRemainingSeconds = (targetMs: number | null): number => {
	if (targetMs === null) return 0;
	return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
};

export function useRateLimitCountdown({ storageKey, onExpire }: UseRateLimitCountdownOptions = {}) {
	const [retryUntilMs, setRetryUntilMs] = useState<number | null>(() => readStoredUntil(storageKey));
	const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
		getRemainingSeconds(readStoredUntil(storageKey))
	);
	const onExpireRef = useRef(onExpire);

	useEffect(() => {
		onExpireRef.current = onExpire;
	}, [onExpire]);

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
		return () => {
			window.clearInterval(timerId);
		};
	}, [retryUntilMs, storageKey]);

	return {
		remainingSeconds,
		isRateLimited: remainingSeconds > 0,
		retryUntilMs,
		startCountdown,
		clearCountdown
	};
}
