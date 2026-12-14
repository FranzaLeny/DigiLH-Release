import { contextBridge, ipcRenderer } from 'electron';

const api: Window['electronIPC'] = {
	configService: (functionName: string, payload?: unknown) =>
		ipcRenderer.invoke('config-service', functionName, payload),
	rencService: (functionName: string, payload?: unknown) =>
		ipcRenderer.invoke('perencanaan-service', functionName, payload),
	keuService: (functionName: string, payload?: unknown) =>
		ipcRenderer.invoke('keuangan-service', functionName, payload),
	authService: (functionName: string, payload?: unknown) =>
		ipcRenderer.invoke('api-auth-service', functionName, payload),
	sipdPeta: {
		get: (route: string, params: unknown) =>
			ipcRenderer.invoke('sipd-fetch', { source: 'sipdPeta', method: 'get', route, params }),
		post: (route: string, params: unknown) =>
			ipcRenderer.invoke('sipd-fetch', { source: 'sipdPeta', method: 'post', route, params })
	},
	sipdRi: {
		get: (route: string, params: unknown) =>
			ipcRenderer.invoke('sipd-fetch', { source: 'sipdRi', method: 'get', route, params }),
		post: (route: string, params: unknown) =>
			ipcRenderer.invoke('sipd-fetch', { source: 'sipdRi', method: 'post', route, params })
	},
	openBrowserAuth: (type: 'peta' | 'ri') => ipcRenderer.invoke('open-browser-auth', type),
	// log: (msg: string) => ipcRenderer.send('log-message', msg),
	onProcessLog: (callback: (log: ProcessLogPayload) => void) => {
		const listener = (_: unknown, log: ProcessLogPayload) => callback(log);
		ipcRenderer.on('process-log', listener);
		return () => {
			ipcRenderer.removeListener('process-log', listener);
		};
	},
	onMemoryUsage: (callback: (memory: MemoryUsagePayload) => void) => {
		const listener = (_: unknown, memory: MemoryUsagePayload) => callback(memory);
		ipcRenderer.on('memory-usage', listener);
		return () => {
			ipcRenderer.removeListener('memory-usage', listener);
		};
	}
};

contextBridge.exposeInMainWorld('electronIPC', api);
