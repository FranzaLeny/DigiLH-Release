import { getErrorMessage } from '@shared/utils/error';
import { BrowserWindow } from 'electron';

export type ProcessLogOptions = {
	message?: string;
	level?: ProcessLogLevel;
	category?: string;
	details?: unknown;
	progress?: number;
	total?: number;
	current?: number;
};

function sendProcessLog(options: ProcessLogOptions): void {
	const { message = '', level = 'info', category, details, progress, total, current } = options;
	const now = new Date();
	const timestamp = now.toLocaleTimeString('id-ID', { hour12: false });
	const payload: ProcessLogPayload = {
		timestamp,
		level,
		message: message || category || '',
		category,
		details,
		progress,
		total,
		current
	};

	const prefix = category ? `[${category}]` : '[ELECTRON]';
	if (level === 'error') {
		console.error(`${prefix} ${message}`, details ?? '');
	}

	const windows = BrowserWindow.getAllWindows();
	for (const win of windows) {
		if (!win.isDestroyed()) {
			win.webContents.send('process-log', payload);
		}
	}
}

function sendProcessLogError(err: string | unknown, category?: string): void {
	const errorMsg = typeof err === 'string' ? err : getErrorMessage(err);
	sendProcessLog({ message: errorMsg, level: 'error', category });
}

function sendProcessLogSuccess(message: string | number, category?: string): void {
	const msg = typeof message === 'number' ? message.toLocaleString('id-ID') : message;
	sendProcessLog({ message: msg, level: 'success', category });
}

const lastProgressSent = new Map<string, number>();

function sendProcessProgress(
	category: string,
	current: number,
	total: number,
	customMessage?: string
): void {
	const now = Date.now();
	const lastSent = lastProgressSent.get(category) || 0;
	const THROTTLE_MS = 1000;

	const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((current / total) * 100))) : 0;
	const isFirstOrLast = current <= 1 || current >= total;

	if (!isFirstOrLast && now - lastSent < THROTTLE_MS) return;

	lastProgressSent.set(category, now);
	if (current >= total) {
		lastProgressSent.delete(category);
	}

	const msg =
		customMessage || `${pct}% (${current.toLocaleString('id-ID')}/${total.toLocaleString('id-ID')})`;

	sendProcessLog({ message: msg, level: 'progress', category, progress: pct, total, current });
}

function startProcessLog(message: string | number | unknown, category?: string): void {
	let msg: string = 'Unknown message';
	if (typeof message === 'number') msg = message.toLocaleString('id-ID');
	if (typeof message === 'string') msg = message;
	if (typeof message === 'object' && message !== null) {
		const keys = Object.keys(message as Record<string, unknown>);
		msg = keys.length > 0 ? `memulai dengan params { ${keys.join(', ')} }` : 'memulai proses...';
	}
	sendProcessLog({ message: msg, level: 'info', category });
}

export const sendProcess = {
	error: sendProcessLogError,
	success: sendProcessLogSuccess,
	start: startProcessLog,
	info: startProcessLog,
	progress: sendProcessProgress
};
