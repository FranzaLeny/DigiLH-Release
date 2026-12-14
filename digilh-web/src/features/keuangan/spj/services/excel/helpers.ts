import type { Worksheet } from 'exceljs';

export const BULAN_NAMES = [
	'Januari',
	'Februari',
	'Maret',
	'April',
	'Mei',
	'Juni',
	'Juli',
	'Agustus',
	'September',
	'Oktober',
	'November',
	'Desember'
];

export const splitKodeRekening = (kode: string): string[] => {
	if (!kode) return Array(6).fill('');
	const parts = kode.split('.');
	const result = Array(6).fill('');

	if (parts.length > 0) result[0] = parts[0] ? `${parts[0]}.` : '';
	if (parts.length > 1) result[1] = parts[1] ? `${parts[1]}.` : '';
	if (parts.length > 2) result[2] = parts[2] ? `${parts[2]}.` : '';
	if (parts.length > 3) result[3] = parts[3] ? `${parts[3]}.` : '';
	if (parts.length > 4) result[4] = parts[4] ? `${parts[4]}.` : '';
	if (parts.length > 5) {
		const remaining = parts.slice(5).join('.');
		result[5] = remaining;
	}

	return result;
};

export const getSpjGroupFormula = ({
	items,
	currentIndex,
	startDataRow,
	colLetter,
	formulaType = 'subtotal'
}: {
	items: { group: number; isGroup?: boolean }[];
	currentIndex: number;
	startDataRow: number;
	colLetter: string;
	formulaType?: 'sum' | 'subtotal';
}): string => {
	const currentGroup = items?.at(currentIndex)?.group ?? 1;
	const nextRow = startDataRow + currentIndex + 1;
	// Calculate the last index to process
	const maxIndex = items.length - 1;
	let lastIndex = -1;

	// Find the end of this group (when we hit a row with same or smaller group level)
	for (let i = currentIndex + 1; i <= maxIndex; i++) {
		if (items[i].group <= currentGroup) {
			lastIndex = i;
			break;
		}
	}

	const endRow = lastIndex === -1 ? startDataRow + maxIndex : startDataRow + lastIndex - 1;

	if (formulaType === 'subtotal') {
		if (nextRow <= endRow) {
			const range = `${colLetter}${nextRow}:${colLetter}${endRow}`;
			return `SUBTOTAL(9,${range})`;
		}
		return '0';
	}

	// For SUM: Only sum direct children (1 level below) and avoid double-counting sub-totals
	let i = currentIndex + 1;
	const childRowNumbers: number[] = [];
	const subtreeEndIndex = lastIndex === -1 ? maxIndex : lastIndex - 1;

	while (i <= subtreeEndIndex) {
		const childLevel = items[i].group;
		childRowNumbers.push(startDataRow + i);
		// Skip all descendants of this child
		i++;
		while (i <= subtreeEndIndex && items[i].group > childLevel) {
			i++;
		}
	}

	if (childRowNumbers.length === 0) return '0';

	// Group contiguous row numbers to keep formula concise e.g. SUM(H10:H12,H15)
	const ranges: string[] = [];
	let rangeStart = childRowNumbers[0];
	let prev = childRowNumbers[0];

	for (let idx = 1; idx < childRowNumbers.length; idx++) {
		const current = childRowNumbers[idx];
		if (current === prev + 1) {
			prev = current;
		} else {
			if (rangeStart === prev) {
				ranges.push(`${colLetter}${rangeStart}`);
			} else {
				ranges.push(`${colLetter}${rangeStart}:${colLetter}${prev}`);
			}
			rangeStart = current;
			prev = current;
		}
	}

	if (rangeStart === prev) {
		ranges.push(`${colLetter}${rangeStart}`);
	} else {
		ranges.push(`${colLetter}${rangeStart}:${colLetter}${prev}`);
	}

	return `SUM(${ranges.join(',')})`;
};

export const getPreviousMonthRef = (
	currentBulanIdx: number,
	colLetter: string,
	rowNumber: number
): string => {
	if (currentBulanIdx === 0) return '0'; // Januari has no previous month
	const prevBulanName = BULAN_NAMES[currentBulanIdx - 1];
	return `='${prevBulanName}'!${colLetter}${rowNumber}`;
};
type SetPageSetupParams = {
	worksheet: Worksheet;
	headerStartRow?: number;
	headerEndRow?: number;
	lastColumn?: number;
	orientation?: 'portrait' | 'landscape';
};
export const setPageSetup = (params: SetPageSetupParams) => {
	const { worksheet, headerStartRow, headerEndRow, lastColumn, orientation } = params;
	const _headerEndRow = headerEndRow || headerStartRow;
	worksheet.views = [{ state: 'normal', showGridLines: false }];
	const lastCol = lastColumn || worksheet.columns.length;
	const lastRow = worksheet.lastRow?.number;
	let printArea: string | undefined;
	if (lastRow) {
		const colName = worksheet.getColumn(lastCol).letter;
		printArea = `A1:${colName}${lastRow}`;
	}
	worksheet.pageSetup = {
		fitToWidth: 1,
		fitToPage: true,
		fitToHeight: 0,
		orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
		showGridLines: false,
		paperSize: 9,
		margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.2, footer: 0.2 },
		printTitlesRow: `${headerStartRow}:${_headerEndRow}`,
		printArea: printArea
	};
	return worksheet;
};
