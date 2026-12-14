import { useCallback, useSyncExternalStore } from 'react';

import { toast } from '@/components/ui/shadcn/toast';

export type ProcessLogEntry = Pick<ProcessLogPayload, 'level' | 'message'> & {
	category?: string;
	progress?: number;
	total?: number;
	current?: number;
};

export function formatLogPayload(payload: ProcessLogPayload): ProcessLogEntry {
	const time = payload.timestamp ? `[${payload.timestamp}]` : '';
	const cat = payload.category ? `[${payload.category}]` : '';
	return {
		message: `${time} ${cat} ${payload.message}`.trim(),
		level: payload.level,
		category: payload.category,
		progress: payload.progress,
		total: payload.total,
		current: payload.current
	};
}

// Global log state store
const globalLogs: Map<string, ProcessLogEntry> = new Map();
let cachedLogsSnapshot: ProcessLogEntry[] = [];

function updateSnapshot() {
	cachedLogsSnapshot = Array.from(globalLogs.values());
}

const listeners = new Set<() => void>();

const GLOBAL_IPC_CLEANUP_KEY = '__SIPD_PROCESS_LOG_IPC_CLEANUP__';

function initIpcListener() {
	if (typeof window === 'undefined' || !window.electronIPC?.onProcessLog) return;

	const win = window as unknown as Record<string, (() => void) | undefined>;
	if (!win[GLOBAL_IPC_CLEANUP_KEY]) {
		win[GLOBAL_IPC_CLEANUP_KEY] = window.electronIPC.onProcessLog((payload: ProcessLogPayload) => {
			addProcessLog(payload);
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

function getSnapshot(): ProcessLogEntry[] {
	return cachedLogsSnapshot;
}

export function addProcessLog(item: ProcessLogPayload) {
	if (item.level === 'error') {
		toast.add({
			title: item.category ? `Error :${item.category}` : 'Error',
			description: item.message,
			type: 'error',
			id: item.category
		});
	}

	const newLog = formatLogPayload(item);
	const catKey = item.category || 'general';
	const key =
		item.level === 'error' ? `error-${catKey}-${Date.now()}-${Math.random()}` : `cat-${catKey}`;

	globalLogs.set(key, newLog);

	if (globalLogs.size >= 50) {
		const oldestKey = globalLogs.keys().next().value;
		if (oldestKey) {
			globalLogs.delete(oldestKey);
		}
	}

	updateSnapshot();
	notify();
}

export function clearProcessLogs(level?: ProcessLogLevel | 'all') {
	if (level && level !== 'all') {
		for (const [key, log] of globalLogs.entries()) {
			if (log.level === level) {
				globalLogs.delete(key);
			}
		}
	} else {
		globalLogs.clear();
	}
	updateSnapshot();
	notify();
}

function notify() {
	for (const listener of listeners) {
		listener();
	}
}

export function useProcessLog() {
	const logs = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

	const addLog = useCallback((item: ProcessLogPayload) => {
		addProcessLog(item);
	}, []);

	const clearLogs = useCallback((level?: ProcessLogLevel | 'all') => {
		clearProcessLogs(level);
	}, []);

	const totalLogs = logs.length;

	return { logs, totalLogs, addLog, clearLogs };
}
