export const snakeToTileCase = (text?: string): string => {
	if (!text) {
		return '';
	}
	return text
		?.replace(/^[-_]*(.)/, (_, c) => c.toUpperCase())
		?.replace(/[-_]+(.)/g, (_, c) => ` ${c.toUpperCase()}`);
};

export const toSlug = (value?: string | null) => {
	let str = value || '';
	str = str.toLowerCase().trim();
	str = str.replace(/\s+/g, '-');
	str = str.replace(/[^\w-]+/g, '');
	return str;
};

const SMALL_WORDS = new Set([
	'dan',
	'di',
	'ke',
	'dari',
	'pada',
	'untuk',
	'yang',
	'dengan',
	'atau',
	'atas',
	'dalam',
	'serta',
	'tentang',
	'terhadap',
	'oleh',
	'sebagai'
]);

const SINGKATAN = new Set([
	'UPTD',
	'UPT',
	'RSUD',
	'SKPD',
	'OPD',
	'BKPSDM',
	'BAPPEDA',
	'BPKAD',
	'BAPENDA',
	'DPMPTSP',
	'BPBD',
	'PP',
	'PKK',
	'KB',
	'SD',
	'SMP',
	'SMA',
	'TK',
	'PAUD',
	'I',
	'II',
	'III',
	'IV',
	'V',
	'VI',
	'VII',
	'VIII',
	'IX',
	'X'
]);

export const toTitleCase = (text?: string | null): string => {
	if (!text) return '';

	return text
		.trim()
		.toLowerCase()
		.split(/\s+/)
		.map((word, index) => {
			const match = word.match(/^([^a-z0-9]*)([a-z0-9]+)([^a-z0-9]*)$/i);
			if (!match) return word;

			const [, prefix, core, suffix] = match;
			const upperCore = core.toUpperCase();

			if (SINGKATAN.has(upperCore)) {
				return `${prefix}${upperCore}${suffix}`;
			}

			if (index > 0 && SMALL_WORDS.has(core)) {
				return `${prefix}${core}${suffix}`;
			}

			const titleCore = core.charAt(0).toUpperCase() + core.slice(1);
			return `${prefix}${titleCore}${suffix}`;
		})
		.join(' ');
};

export const getCityName = (daerah?: string): string => {
	if (!daerah) return 'LEMBATA';
	return daerah.replace(/^(kabupaten|kab\.?|kota)\s*/i, '').trim();
};

export const camelToTitleCase = (str: string): string => {
	return str
		.replace(/([A-Z])/g, ' $1')
		.replace(/^./, (match) => match.toUpperCase())
		.trim();
};

const INVALID_FILENAME_CHARS = /[\p{Cc}<>:"/\\|?*]/gu;
const WINDOWS_RESERVED_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

export const truncateWords = (text: string, maxLength: number, suffix = '...'): string => {
	text = text.trim();

	if (text.length <= maxLength) {
		return text;
	}

	if (maxLength <= suffix.length) {
		return suffix.slice(0, maxLength);
	}

	const availableLength = maxLength - suffix.length;
	let truncated = text.slice(0, availableLength).trimEnd();

	const lastSpace = truncated.lastIndexOf(' ');
	if (lastSpace > 0) {
		truncated = truncated.slice(0, lastSpace);
	}

	const words = truncated.split(/\s+/);

	while (words.length > 0) {
		const lastWord = words.at(-1)?.toLowerCase();

		if (!lastWord || !SMALL_WORDS.has(lastWord)) {
			break;
		}

		words.pop();
	}

	const result = words.join(' ');

	return result ? `${result}${suffix}` : suffix;
};

export const createFilename = (
	parts: readonly (string | null | undefined)[],
	{
		separator = '-',
		maxLength = 255,
		fallback = 'file',
		truncateSuffix = '...'
	}: { separator?: string; maxLength?: number; fallback?: string; truncateSuffix?: string } = {}
): string => {
	let filename = parts
		.filter((part): part is string => !!part?.trim())
		.map((part) => part.trim().replace(INVALID_FILENAME_CHARS, '').replace(/\s+/g, ' '))
		.filter(Boolean)
		.join(separator)
		.replace(new RegExp(`${separator}+`, 'g'), separator)
		.replace(/^[ .]+|[ .]+$/g, '');

	if (!filename) {
		filename = fallback;
	}

	if (WINDOWS_RESERVED_NAMES.test(filename)) {
		filename = `_${filename}`;
	}

	if (filename.length > maxLength) {
		filename = truncateWords(filename, maxLength, truncateSuffix);
	}

	return filename;
};

export const getInitials = (text?: string | null): string => {
	if (!text?.trim()) return '';
	const words = text.trim().split(/\s+/).filter(Boolean);
	const significantWords = words.filter((word) => !SMALL_WORDS.has(word.toLowerCase()));
	const targetWords = significantWords.length > 0 ? significantWords : words;
	return targetWords
		.map((word) => word[0])
		.join('')
		.toUpperCase();
};
