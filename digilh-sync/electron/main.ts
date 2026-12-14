import { join } from 'node:path';

import { getErrorMessage } from '@shared/utils/error';
import { app, BrowserWindow, ipcMain, screen } from 'electron';
import Store from 'electron-store';

interface WindowBounds {
	x?: number;
	y?: number;
	width: number;
	height: number;
}

const store = new Store<{ windowBounds?: WindowBounds }>();

let mainWindow: BrowserWindow | null = null;

const isValidPosition = (bounds?: WindowBounds): boolean => {
	if (!bounds || bounds.x === undefined || bounds.y === undefined) {
		return false;
	}

	const displays = screen.getAllDisplays();
	if (displays.length === 1) {
		return false;
	}
	return displays.some((display) => {
		const { x, y, width, height } = display.bounds;
		return bounds.x! >= x && bounds.x! < x + width && bounds.y! >= y && bounds.y! < y + height;
	});
};

const createWindow = (): void => {
	const savedBounds = store.get('windowBounds');
	const hasValidPos = isValidPosition(savedBounds);

	mainWindow = new BrowserWindow({
		width: savedBounds?.width ?? 1200,
		height: savedBounds?.height ?? 800,
		x: hasValidPos ? savedBounds?.x : undefined,
		y: hasValidPos ? savedBounds?.y : undefined,
		webPreferences: {
			preload: join(__dirname, '../preload/index.js'),
			nodeIntegration: false,
			contextIsolation: true,
			webSecurity: false
		},
		backgroundColor: '#0f172a',
		show: false
	});

	const saveBounds = (): void => {
		if (mainWindow && !mainWindow.isMinimized()) {
			store.set('windowBounds', mainWindow.getBounds());
		}
	};

	mainWindow.on('resize', saveBounds);
	mainWindow.on('move', saveBounds);

	mainWindow.webContents.session.webRequest.onBeforeSendHeaders(
		{ urls: ['<all_urls>'] },
		(details, callback) => {
			details.requestHeaders.Origin = 'https://sipd.kemendagri.go.id';
			details.requestHeaders.Referer = 'https://sipd.kemendagri.go.id/';
			callback({ requestHeaders: details.requestHeaders });
		}
	);

	mainWindow.on('ready-to-show', () => {
		mainWindow?.show();
	});

	if (process.env.NODE_ENV === 'development') {
		mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL || 'http://localhost:5173');
	} else {
		mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
	}
};

import { runMigrations } from './db/migrate';
import { isApiFetchError } from './fetchers/api';
import { sendProcess } from './utils/logger';
import { startMemoryMonitor, stopMemoryMonitor } from './utils/memory-monitor';

app.whenReady().then(async () => {
	await runMigrations();

	createWindow();
	startMemoryMonitor();

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) {
			createWindow();
		}
	});
});

app.on('window-all-closed', () => {
	stopMemoryMonitor();
	if (process.platform !== 'darwin') {
		app.quit();
	}
});

// 1. Tangkap jika proses Renderer / GPU crash
app.on('render-process-gone', (_event, _webContents, details) => {
	console.error('Renderer process crashed/killed:', details);
	// details.reason bisa bernilai: 'crashed', 'oom', 'killed', 'integrity-failure'
});

app.on('child-process-gone', (_event, details) => {
	console.error('Child process gone:', details);
});

// 2. Tangkap uncaught exception di Main Process
process.on('uncaughtException', (error) => {
	console.error('Uncaught Exception di Main Process:', error);
});

process.on('unhandledRejection', (reason) => {
	console.error('Unhandled Rejection di Main Process:', reason);
});

// Generic IPC service dispatcher — eliminates duplicate handler boilerplate
// biome-ignore lint/suspicious/noExplicitAny: <any>
const registerServiceHandler = <T extends Record<string, (...args: any[]) => unknown>>(
	channel: string,
	importService: () => Promise<T>
): void => {
	ipcMain.handle(channel, async (_: unknown, resolvedName: keyof T, payload?: unknown) => {
		try {
			// [DIUBAH]: Panggil fungsi importnya di sini
			const services = await importService();
			const fn = services[resolvedName];

			if (typeof fn !== 'function') {
				throw new Error(`Function '${String(resolvedName)}' is not defined in service module.`);
			}

			return await fn(payload);
		} catch (error) {
			sendProcess.error(error, `${channel}-${String(resolvedName)}`);
			if (isApiFetchError(error)) {
				return {
					error: getErrorMessage(error),
					status: error.status,
					...(error.errorCode !== undefined ? { errorCode: error.errorCode } : {}),
					...(error.retryAfter !== undefined ? { retryAfter: error.retryAfter } : {}),
					...(error.retryAt !== undefined ? { retryAt: error.retryAt } : {})
				};
			}
			return { error: getErrorMessage(error) };
		}
	});
};
// Auth Handler
ipcMain.handle('open-browser-auth', async (_, type: 'peta' | 'ri') => {
	try {
		const url =
			type === 'peta'
				? 'https://service.sipd.kemendagri.go.id/auth/auth/login'
				: 'https://sipd-ri.kemendagri.go.id/';
		const tokenType = type === 'peta' ? 'sipd_peta_token' : 'sipd_ri_token';
		const { openSipdAuthWindow } = await import('./auth/browser-auth');
		return { success: await openSipdAuthWindow(url, tokenType) };
	} catch (error: unknown) {
		return { success: false, error: getErrorMessage(error) };
	}
});

// Centralized Service Dispatch Handlers
registerServiceHandler('perencanaan-service', () => import('./services/perencanaan'));
registerServiceHandler('keuangan-service', () => import('./services/keuangan'));
registerServiceHandler('config-service', () => import('./services/config'));
registerServiceHandler('api-auth-service', () => import('./services/api-auth'));
