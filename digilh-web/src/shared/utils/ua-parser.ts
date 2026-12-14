export type BrowserType = 'Browser' | 'Bot' | 'Unknown';

export type Browser = { name: string; version: string; major: number | null; type: BrowserType };

export type OS = { name: string; version: string };

export type Device = {
	type: 'Mobile' | 'Tablet' | 'Desktop' | 'Bot' | 'Unknown';
	vendor?: string;
	model?: string;
};

export const parseUserAgent = (ua: string): { browser: Browser; os: OS; device: Device } => {
	const uaRaw = ua?.toLowerCase();
	if (!uaRaw || uaRaw === 'unknown') {
		return {
			browser: { name: 'Unknown', version: '', major: null, type: 'Unknown' },
			os: { name: 'Unknown', version: '' },
			device: { type: 'Unknown' }
		};
	}

	let browser: Browser = { name: 'Unknown', version: '', major: null, type: 'Browser' };

	const browserRules = [
		{ name: 'Brave', regex: /brave/ },
		{ name: 'Edge', regex: /edg/ },
		{ name: 'Opera', regex: /opera|opr/ },
		{ name: 'Google Chrome', regex: /\b(?:chrome|crios)\b/ },
		{ name: 'Chromium', regex: /chromium/ },
		{ name: 'Firefox', regex: /firefox/ },
		{ name: 'Safari', regex: /safari/ }
	];

	for (const rule of browserRules) {
		if (rule.regex.test(uaRaw)) {
			let version = '';

			if (['Brave', 'Edge', 'Opera', 'Google Chrome', 'Chromium'].includes(rule.name)) {
				const brandMatch = uaRaw.match(new RegExp(`"${rule.name.toLowerCase()}"[;]?v="?([\\d.]+)"?`));
				version = brandMatch?.[1] || '';
			}

			if (!version) {
				const versionMatch = uaRaw.match(
					/(?:version\/|chrome\/|crios\/|edg\/|firefox\/|opr\/|opera\/)([\d.]+)/
				);
				version = versionMatch?.[1] || '';
			}

			browser = {
				name: rule.name,
				version,
				major: version ? parseInt(version.split('.')[0], 10) : null,
				type: /bot|crawl|spider/.test(uaRaw) ? 'Bot' : 'Browser'
			};
			break;
		}
	}

	let os: OS = { name: 'Unknown', version: '' };

	const osRules = [
		{ name: 'Windows', regex: /windows/ },
		{ name: 'Android', regex: /android/ },
		{ name: 'iOS', regex: /os .* like mac os x/ },
		{ name: 'macOS', regex: /mac os x/ },
		{ name: 'Linux', regex: /linux/ }
	];

	for (const rule of osRules) {
		if (rule.regex.test(uaRaw)) {
			let versionMatch: RegExpMatchArray | null = null;
			if (rule.name === 'Windows') versionMatch = uaRaw.match(/windows nt ([\d.]+)/);
			else if (rule.name === 'Android') versionMatch = uaRaw.match(/android ([\d.]+)/);
			else if (rule.name === 'iOS') versionMatch = uaRaw.match(/os ([\d_]+) like mac os x/);
			else if (rule.name === 'macOS') versionMatch = uaRaw.match(/mac os x ([\d_]+)/);

			const version = versionMatch?.[1]?.replace(/_/g, '.') || '';

			os = { name: rule.name, version };
			break;
		}
	}

	let device: Device = { type: 'Desktop' };

	if (/bot|crawl|spider/i.test(uaRaw)) {
		device = { type: 'Bot' };
	} else if (/ipad/i.test(uaRaw)) {
		device = { type: 'Tablet', vendor: 'Apple', model: 'iPad' };
	} else if (/iphone/i.test(uaRaw)) {
		device = { type: 'Mobile', vendor: 'Apple', model: 'iPhone' };
	} else if (/android/i.test(uaRaw)) {
		device = { type: /mobile/i.test(uaRaw) ? 'Mobile' : 'Tablet' };
	}

	return { browser, os, device };
};
