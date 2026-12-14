import { app, BrowserWindow } from 'electron';

let intervalTimer: NodeJS.Timeout | null = null;
const MEMORY_POLL_INTERVAL_MS = 2000;

const broadcastMemoryUsage = (): void => {
	const windows = BrowserWindow.getAllWindows();
	if (windows.length === 0) return;

	// Mengambil metrik seluruh proses Electron yang aktif (Main/Browser, Renderer/Tab, GPU, Utility, dll.)
	const metrics = app.getAppMetrics();

	const processes: MemoryProcessMetric[] = metrics.map((m) => {
		// Prioritaskan privateBytes (Private Working Set) agar sesuai dengan Task Manager Windows
		const memoryKB =
			m.memory.privateBytes !== undefined && m.memory.privateBytes > 0
				? m.memory.privateBytes
				: m.memory.workingSetSize;

		return { pid: m.pid, type: m.type, memoryMB: Number((memoryKB / 1024).toFixed(2)) };
	});

	const totalMemoryMB = Number(processes.reduce((acc, curr) => acc + curr.memoryMB, 0).toFixed(2));

	const now = new Date();
	const timestamp = now.toLocaleTimeString('id-ID', { hour12: false });

	const payload: MemoryUsagePayload = { timestamp, totalMemoryMB, processes };

	for (const win of windows) {
		if (!win.isDestroyed()) {
			win.webContents.send('memory-usage', payload);
		}
	}
};

export const startMemoryMonitor = (intervalMs = MEMORY_POLL_INTERVAL_MS): void => {
	if (intervalTimer) return;
	broadcastMemoryUsage();
	intervalTimer = setInterval(broadcastMemoryUsage, intervalMs);
};

export const stopMemoryMonitor = (): void => {
	if (intervalTimer) {
		clearInterval(intervalTimer);
		intervalTimer = null;
	}
};
