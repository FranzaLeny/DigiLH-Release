import { useIsMutating } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

let globalRunningTask: string | null = null;
const listeners = new Set<() => void>();

export const setGlobalRunningTask = (task: string | null): void => {
	globalRunningTask = task;
	for (const listener of listeners) {
		listener();
	}
};

export const getGlobalRunningTask = (): string | null => globalRunningTask;

export function useProcessLock() {
	const manualTask = useSyncExternalStore(
		(callback) => {
			listeners.add(callback);
			return () => {
				listeners.delete(callback);
			};
		},
		() => globalRunningTask
	);

	const mutatingCount = useIsMutating();
	const isLocked = Boolean(manualTask) || mutatingCount > 0;
	const runningTask = manualTask || (mutatingCount > 0 ? 'Sedang memproses data...' : null);

	const lock = (task: string): void => {
		setGlobalRunningTask(task);
	};

	const unlock = (): void => {
		setGlobalRunningTask(null);
	};

	return { isLocked, runningTask, lock, unlock };
}
