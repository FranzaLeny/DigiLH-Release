import type { Column, Font } from 'exceljs';

export const FONT: Partial<Font> = { name: 'Arial', size: 10 };
export const CURRENCY_FORMAT = '#,##0;[Red](#,##0);"-"';

export const splitKodeRekening = (kode: string): string[] => {
	if (!kode) return Array(6).fill('');
	const parts = kode.split('.');
	const result = Array(6).fill('');
	for (let i = 0; i < Math.min(parts.length, 6); i++) {
		if (i === 5) {
			result[i] = parts.slice(5).join('.');
		} else {
			result[i] = i === parts.length - 1 ? parts[i] : `${parts[i]}.`;
		}
	}
	return result;
};

export const sanitizeSheetName = (raw: string): string => {
	return raw
		.replace(/[<>:"/\\|?*[\]]/g, '_')
		.trim()
		.substring(0, 31)
		.trim();
};

export const COLS = {
	kode1: {
		key: 'kd_1',
		width: 12.77,
		letter: 'A',
		number: 1,
		style: { font: FONT, alignment: { horizontal: 'left', shrinkToFit: true } }
	},
	kode2: { key: 'kd_2', width: 1.77, letter: 'B', number: 2, style: { font: FONT } },
	uraian: { key: 'uraian', width: 35.77, letter: 'C', number: 3, style: { font: FONT } },
	pagu: { key: 'pagu', width: 10.77, letter: 'D', number: 4, style: { font: FONT } },
	totalRak: { key: 'totalRak', width: 10.77, letter: 'E', number: 5, style: { font: FONT } },
	bln01: { key: 'bln01', width: 9.77, letter: 'F', number: 6, style: { font: FONT } },
	bln02: { key: 'bln02', width: 9.77, letter: 'G', number: 7, style: { font: FONT } },
	bln03: { key: 'bln03', width: 9.77, letter: 'H', number: 8, style: { font: FONT } },
	bln04: { key: 'bln04', width: 9.77, letter: 'I', number: 9, style: { font: FONT } },
	bln05: { key: 'bln05', width: 9.77, letter: 'J', number: 10, style: { font: FONT } },
	bln06: { key: 'bln06', width: 9.77, letter: 'K', number: 11, style: { font: FONT } },
	bln07: { key: 'bln07', width: 9.77, letter: 'L', number: 12, style: { font: FONT } },
	bln08: { key: 'bln08', width: 9.77, letter: 'M', number: 13, style: { font: FONT } },
	bln09: { key: 'bln09', width: 9.77, letter: 'N', number: 14, style: { font: FONT } },
	bln10: { key: 'bln10', width: 9.77, letter: 'O', number: 15, style: { font: FONT } },
	bln11: { key: 'bln11', width: 9.77, letter: 'P', number: 16, style: { font: FONT } },
	bln12: { key: 'bln12', width: 9.77, letter: 'Q', number: 17, style: { font: FONT } },
	spacer: { key: 'spacer', width: 5.77, letter: 'R', number: 18, style: { font: FONT } },
	sisa: { key: 'sisa', width: 14.77, letter: 'S', number: 19, style: { font: FONT } }
} as const satisfies Record<string, Partial<Column> & { letter: string; number: number }>;

export const MONTH_COLS = [
	COLS.bln01,
	COLS.bln02,
	COLS.bln03,
	COLS.bln04,
	COLS.bln05,
	COLS.bln06,
	COLS.bln07,
	COLS.bln08,
	COLS.bln09,
	COLS.bln10,
	COLS.bln11,
	COLS.bln12
] as const;

export const CURRENCY_COLS = [COLS.pagu, COLS.totalRak, ...MONTH_COLS, COLS.sisa] as const;

export const getRakGroupFormula = ({
	items,
	currentIndex,
	startDataRow,
	colLetter,
	formulaType = 'subtotal'
}: {
	items: { kodeAkun: string; isGroup: boolean }[];
	currentIndex: number;
	startDataRow: number;
	colLetter: string;
	formulaType?: 'sum' | 'subtotal';
}): string => {
	const currentItem = items[currentIndex];
	const currentLevel = currentItem.kodeAkun.split('.').length;
	const nextRow = startDataRow + currentIndex + 1;
	const maxIndex = items.length - 1;
	let lastIndex = -1;

	for (let i = currentIndex + 1; i <= maxIndex; i++) {
		const lvl = items[i].kodeAkun.split('.').length;
		if (lvl <= currentLevel) {
			lastIndex = i;
			break;
		}
	}

	const endRow = lastIndex === -1 ? startDataRow + maxIndex : startDataRow + lastIndex - 1;

	if (formulaType === 'subtotal') {
		if (nextRow <= endRow) {
			return `SUBTOTAL(9,${colLetter}${nextRow}:${colLetter}${endRow})`;
		}
		return '0';
	}

	// For SUM, only sum direct children to prevent double-counting
	let i = currentIndex + 1;
	const subtreeEnd = lastIndex === -1 ? maxIndex : lastIndex - 1;
	const directChildRows: number[] = [];

	while (i <= subtreeEnd) {
		const childLvl = items[i].kodeAkun.split('.').length;
		directChildRows.push(startDataRow + i);
		i++;
		while (i <= subtreeEnd && items[i].kodeAkun.split('.').length > childLvl) {
			i++;
		}
	}

	if (directChildRows.length === 0) return '0';
	return `SUM(${directChildRows.map((r) => `${colLetter}${r}`).join(',')})`;
};
