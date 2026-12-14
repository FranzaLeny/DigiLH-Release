import { setConfig } from '@electron/services/config';
import { BrowserWindow } from 'electron';

export const openSipdAuthWindow = async (
	targetUrl: string,
	tokenType: 'sipd_peta_token' | 'sipd_ri_token'
): Promise<boolean> => {
	return new Promise((resolve, _reject) => {
		const authWin = new BrowserWindow({
			width: 800,
			height: 800,
			show: true,
			webPreferences: { nodeIntegration: false, contextIsolation: true }
		});

		authWin.loadURL(targetUrl);

		// We will attach a debugger to sniff the network traffic for the login response
		try {
			authWin.webContents.debugger.attach('1.3');
		} catch (e) {
			console.warn('[Auth] Failed to attach debugger:', e);
		}

		authWin.webContents.debugger.sendCommand('Network.enable');

		const cleanup = () => {
			try {
				if (!authWin.isDestroyed() && authWin.webContents?.debugger.isAttached()) {
					authWin.webContents.debugger.detach();
				}
			} catch {
				// Ignore errors during debugger detach
			}
		};

		authWin.webContents.debugger.on('message', async (_event, method, params) => {
			// Listen for network responses
			if (method === 'Network.responseReceived') {
				const url = params.response.url;
				// SIPD PETA Login Endpoint or SIPD RI Login Endpoint
				if (url.includes('/auth/auth/login') || url.includes('/api/auth/auth/login')) {
					const requestId = params.requestId;

					// Get the response body
					try {
						const res = (await authWin.webContents.debugger.sendCommand('Network.getResponseBody', {
							requestId
						})) as { body: string };

						const data = JSON.parse(res.body);
						if (data?.token) {
							await setConfig(tokenType, data.token);
							cleanup();
							authWin.close();
							resolve(true);
						}
					} catch {
						// Ignore parse errors or fetch body errors for non-json responses
					}
				}
			}
		});

		authWin.on('closed', () => {
			cleanup();
			resolve(false); // closed before success
		});
	});
};
