export const toProperCase = (text?: string | null, forceLowerCase: boolean = false): string => {
	if (!text) return '';
	if (forceLowerCase) {
		return text.toLowerCase().replace(/\b\w/g, (match) => match.toUpperCase());
	}
	return text.replace(/\b\w/g, (match) => match.toUpperCase());
};

export const snakeToTitleCase = (text?: string | null): string => {
	if (!text) {
		return '';
	}
	return text
		.replace(/^[-_]*(.)/, (_, c) => c.toUpperCase())
		.replace(/[-_]+(.)/g, (_, c) => ` ${c.toUpperCase()}`);
};

export const toTitleCase = (text?: string | null, forceLowerCase: boolean = false): string => {
	if (!text) return '';
	if (forceLowerCase) {
		return text.toLowerCase().replace(/(^|[.?!]\s+)([a-z])/g, (match) => match.toUpperCase());
	}
	return text.replace(/(^|[.?!]\s+)([a-z])/g, (match) => match.toUpperCase());
};

export const toSlug = (str?: string | null): string => {
	if (!str) return '';
	let clean = str.toLowerCase().trim();
	clean = clean.replace(/\s+/g, '-');
	clean = clean.replace(/[^\w-]+/g, '');
	return clean;
};

export const toRoman = (month: number): string => {
	const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

	return romans[month - 1] || '';
};

export const getInitials = (sentence?: string | null): string => {
	if (!sentence) return '';
	return (sentence.match(/\b\w/g) || []).join('');
};
