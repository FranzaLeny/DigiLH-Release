export type CSSVariableType = {
	fontSize?: number | null;
	fontFamily?: string | null;
	paddingVertical?: number | null;
	paddingHorizontal?: number | null;
	lineHeight?: number | null;
	zoom?: number | null;
};
export type PaperSizeKey = 'a4' | 'f4' | 'legal' | 'letter';

export type PaperDimension = {
	width: number; // in mm
	height: number; // in mm
	label: string;
};

export const PAPER_SIZES: Record<PaperSizeKey, PaperDimension> = {
	a4: { width: 210, height: 297, label: 'A4 (210 × 297 mm)' },
	f4: { width: 215, height: 330, label: 'F4 / Folio (215 × 330 mm)' },
	legal: { width: 216, height: 356, label: 'Legal (216 × 356 mm)' },
	letter: { width: 216, height: 279, label: 'Letter (216 × 279 mm)' }
};

export const PAPER_SIZE_OPTIONS: Array<{ value: PaperSizeKey; label: string }> = (
	Object.keys(PAPER_SIZES) as PaperSizeKey[]
).map((key) => ({ value: key, label: PAPER_SIZES[key].label }));

export type CSSPageType = {
	marginTop: number;
	marginBottom: number;
	marginPageBottom?: number;
	marginLeft: number;
	marginRight: number;
	zoom?: number | null;
	paperSize?: PaperSizeKey;
	paperWidth?: number;
	paperHeight?: number;
};

export const formatCSSPage = (settings: CSSPageType, isLandscape = false) => {
	const paper = settings.paperSize ? PAPER_SIZES[settings.paperSize] : PAPER_SIZES.a4;
	const width = settings.paperWidth || paper?.width || 210;
	const height = settings.paperHeight || paper?.height || 297;

	const printWidth = isLandscape ? height : width;
	const printHeight = isLandscape ? width : height;

	return `
@media print {
	html, body {
		height: auto;
	}
	table {
		border-collapse: collapse;
	}
	.page-item {
		break-after: page;
        page-break-after: always;
        
        break-inside: avoid;
        page-break-inside: avoid;
	}
	.page-item:last-child {
		page-break-after: auto;
	}
	@page {
		margin: ${settings.marginTop}mm ${settings.marginRight}mm ${settings.marginPageBottom ?? settings.marginBottom}mm ${settings.marginLeft}mm;
		size: ${isLandscape ? 'landscape' : 'portrait'};

	}
	.zoom-print {
		zoom: ${settings.zoom ?? 100}%;
	}
}
@media screen {
	.zoom-print {
		max-height: ${printHeight - (settings.marginTop ?? 0) - (settings.marginBottom ?? 0)}mm;
		height: ${printHeight - (settings.marginTop ?? 0) - (settings.marginBottom ?? 0)}mm;
		max-width: ${printWidth - (settings.marginLeft ?? 0) - (settings.marginRight ?? 0)}mm;
		width: ${printWidth - (settings.marginLeft ?? 0) - (settings.marginRight ?? 0)}mm;
		overflow: hidden;
		zoom: ${settings.zoom ?? 100}%;
	}
}
`;
};

export const formatCSSVariable = (settings: CSSVariableType) => {
	return {
		'--fontSize': `${settings.fontSize ?? 12}pt`,
		'--fontFamily': settings.fontFamily || 'arial',
		'--lineHeight': `${settings.lineHeight ?? 1.15}`,
		'--paddingVertical': `${settings.paddingVertical ?? 1}px`,
		'--paddingHorizontal': `${settings.paddingHorizontal ?? 1}px`,
		'--zoom': `${settings.zoom ?? 100}%`
	} as React.CSSProperties;
};
