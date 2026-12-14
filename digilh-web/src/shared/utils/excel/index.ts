import { type Alignment, type Cell, Workbook, type Worksheet } from 'exceljs';
import saveAs from 'file-saver';

import { APP_CONFIG } from '@/shared/config/app-config';

export type InitWorkbookOptions = { title?: string; category?: string; keywords?: string };

export const initWorkbook = (options?: InitWorkbookOptions): Workbook => {
	const workbook = new Workbook();
	workbook.creator = APP_CONFIG.creator;
	workbook.title = options?.title ?? APP_CONFIG.brandName;
	workbook.category = options?.category ?? APP_CONFIG.organization;
	workbook.keywords = options?.keywords ?? APP_CONFIG.name;
	workbook.company = APP_CONFIG.organization;
	workbook.created = new Date();
	return workbook;
};

export const setHorizontal = (cell: Cell, align: Alignment['horizontal']) => {
	cell.alignment = { ...cell.alignment, horizontal: align };
};

export const setVertical = (cell: Cell, align: Alignment['vertical']) => {
	cell.alignment = { ...cell.alignment, vertical: align };
};

export const applyRowBorder = ({
	row,
	isHeader = false,
	isFirstRow = true,
	isLastRow = true,
	isTitle = false,
	center = false,
	bold = false,
	maxCol,
	wrap,
	includeEmpty = true
}: {
	row: ReturnType<Worksheet['addRow']>;
	isHeader?: boolean;
	isFirstRow?: boolean;
	isLastRow?: boolean;
	maxCol?: number;
	isTitle?: boolean;
	bold?: boolean;
	center?: boolean;
	wrap?: number[] | true;
	includeEmpty?: boolean;
}) => {
	row.eachCell({ includeEmpty }, (cell, colNumber) => {
		const lastColumn = maxCol ?? row.cellCount;
		if (colNumber <= lastColumn) {
			const isLastCell = colNumber === lastColumn;
			cell.border = {
				top: { style: isFirstRow ? 'thin' : 'hair' },
				left: { style: colNumber === 1 ? 'thin' : 'hair' },
				bottom: { style: isLastRow ? 'thin' : 'hair' },
				right: { style: isLastCell ? 'thin' : 'hair' }
			};
			cell.alignment = { ...cell.alignment, vertical: 'middle' };
			if (bold || isHeader || isTitle) {
				cell.font = { ...cell.font, bold: true };
			}
			if (center || isHeader || isTitle) {
				cell.alignment = { ...cell.alignment, horizontal: 'center' };
			}
			if (wrap === true) {
				cell.alignment.wrapText = true;
			} else if (Array.isArray(wrap)) {
				if (wrap.includes(colNumber)) {
					cell.alignment.wrapText = true;
				} else {
					cell.alignment.shrinkToFit = true;
				}
			} else {
				cell.alignment.shrinkToFit = true;
			}
			if (isHeader) {
				cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E0E0E0' } };
			}
		}
	});
};

// export const formatCurrency = (cell: ReturnType<Worksheet['getCell']>) => {
// 	cell.numFmt = '#,##0';
// };

export const sanitizeCellName = ({
	isSblm,
	idx,
	suffix
}: {
	isSblm?: boolean;
	idx?: number | string | null;
	suffix?: string;
}): string => {
	const idxStr = idx !== undefined && idx !== null ? `S${idx}_` : '';
	const raw = isSblm ? `sblm_${idxStr}${suffix || ''}` : `${idxStr}${suffix || ''}`;
	return raw.replace(/[^a-zA-Z0-9_.]/g, '_');
};

export const numberToColumn = (number: number): string => {
	let column = '';
	let colNum = number;
	while (colNum > 0) {
		const remainder = (colNum - 1) % 26;
		column = String.fromCharCode(65 + remainder) + column;
		colNum = Math.floor((colNum - 1) / 26);
	}
	return column;
};

export const getColumnNumberByKey = (ws: Worksheet, key: string) => {
	return ws.getColumn(key).number;
};

export const saveWorkbook = async (workbook: Workbook, filename: string) => {
	try {
		const { buffer, fileName } = await writeWorkbookBuffer(workbook, filename);
		const blob = new Blob([buffer], {
			type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
		});
		saveAs(blob, fileName);
	} catch (error) {
		console.error('Gagal menyimpan workbook:', error);
		throw error;
	}
};

/** Worker-safe: menghasilkan ArrayBuffer tanpa DOM dependency */
export const writeWorkbookBuffer = async (workbook: Workbook, filename: string) => {
	const rawBuffer = await workbook.xlsx.writeBuffer();

	let buffer: ArrayBuffer;

	if (rawBuffer instanceof ArrayBuffer) {
		buffer = rawBuffer;
	} else {
		// Karena rawBuffer berupa Buffer / Uint8Array (TypedArray),
		// buat Uint8Array baru untuk mengambil slice byteOffset & byteLength secara presisi
		const view = new Uint8Array(rawBuffer);
		buffer = view.buffer.slice(view.byteOffset, view.byteOffset + view.byteLength);
	}

	// Sanitasi nama file
	const cleanName = filename
		.replace(/\.[^/.]+$/, '')
		.replace(/[^\w\s-]/g, '_')
		.trim()
		.substring(0, 150);

	return { buffer, fileName: `${cleanName || 'export'}.xlsx` };
};

/** Main-thread only: trigger browser download dari ArrayBuffer */
export const downloadBuffer = (buffer: ArrayBuffer, fileName: string) => {
	const safeFileName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
	const blob = new Blob([buffer], {
		type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
	});
	saveAs(blob, safeFileName);
};
