import { useMemo, useSyncExternalStore } from 'react';

export function formatMB(megabytes: number): string {
	if (!megabytes || megabytes <= 0) return '0 MB';
	if (megabytes >= 1024) {
		return `${(megabytes / 1024).toFixed(2)} GB`;
	}
	return `${megabytes.toFixed(1)} MB`;
}

export interface MemoryState {
	current: MemoryUsagePayload | null;
	history: MemoryUsagePayload[];
	peakMemoryMB: number;
	peakTimestamp: string;
}

let globalMemoryState: MemoryState = {
	current: null,
	history: [],
	peakMemoryMB: 0,
	peakTimestamp: ''
};

const MAX_HISTORY = 10;
const listeners = new Set<() => void>();
const GLOBAL_IPC_CLEANUP_KEY = '__SIPD_MEMORY_USAGE_IPC_CLEANUP__';

function initIpcListener() {
	if (typeof window === 'undefined' || !window.electronIPC?.onMemoryUsage) return;

	const win = window as unknown as Record<string, (() => void) | undefined>;
	if (!win[GLOBAL_IPC_CLEANUP_KEY]) {
		win[GLOBAL_IPC_CLEANUP_KEY] = window.electronIPC.onMemoryUsage((payload: MemoryUsagePayload) => {
			const nextHistory = [...globalMemoryState.history, payload];
			if (nextHistory.length > MAX_HISTORY) {
				nextHistory.shift();
			}

			const isNewPeak = payload.totalMemoryMB > globalMemoryState.peakMemoryMB;
			const nextPeak = isNewPeak ? payload.totalMemoryMB : globalMemoryState.peakMemoryMB;
			const nextPeakTime = isNewPeak ? payload.timestamp : globalMemoryState.peakTimestamp;

			globalMemoryState = {
				current: payload,
				history: nextHistory,
				peakMemoryMB: nextPeak,
				peakTimestamp: nextPeakTime
			};
			notify();
		});
	}
}

function subscribe(listener: () => void) {
	initIpcListener();
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function getSnapshot() {
	return globalMemoryState;
}

function notify() {
	for (const listener of listeners) {
		listener();
	}
}

export function useMemoryUsage() {
	const memoryState = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

	const totalMemoryMB = memoryState.current?.totalMemoryMB ?? 0;
	const peakMemoryMB = memoryState.peakMemoryMB;
	const peakTimestamp = memoryState.peakTimestamp;
	const processes = useMemo(() => memoryState.current?.processes ?? [], [memoryState.current]);

	const formattedTotalMemory = useMemo(() => formatMB(totalMemoryMB), [totalMemoryMB]);
	const formattedPeakMemory = useMemo(() => formatMB(peakMemoryMB), [peakMemoryMB]);

	return {
		current: memoryState.current,
		history: memoryState.history,
		totalMemoryMB,
		formattedTotalMemory,
		peakMemoryMB,
		formattedPeakMemory,
		peakTimestamp,
		processes
	};
}
