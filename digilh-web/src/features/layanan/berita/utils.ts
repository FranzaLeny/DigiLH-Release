export type TocItem = { id: string; text: string; level: number };

export type FontSizeScale = 'sm' | 'base' | 'lg';

export const extractPlainText = (node: unknown): string => {
	if (!node || typeof node !== 'object') return '';
	const record = node as Record<string, unknown>;
	let text = typeof record.text === 'string' ? record.text : '';
	if (Array.isArray(record.content)) {
		text += ` ${record.content.map(extractPlainText).join(' ')}`;
	}
	return text;
};

export const slugifyHeading = (text: string, index: number): string => {
	const cleaned = text
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');
	return cleaned ? `section-${cleaned}-${index}` : `section-${index}`;
};
