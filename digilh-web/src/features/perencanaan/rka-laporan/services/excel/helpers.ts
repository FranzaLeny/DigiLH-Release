import type { Alignment, Cell, CellValue, Column, Font, Row, Workbook, Worksheet } from 'exceljs';

import { formatLongDate } from '@/shared/utils/date';
import { applyRowBorder, setHorizontal, setVertical } from '@/shared/utils/excel';
import { DEFAULT_TAPD_ANGGOTA, getLaporanRkaOption } from '../../constants';
import type {
	LapRkaPendapatan,
	LapRkaPendapatanRinciItem,
	LapRkaSubGiat,
	LapRkaSubGiatRinciItem,
	LapRkaTapdAnggota
} from '../../types';

export type KepalaSkpdType = {
	namaKepalaSkpd?: string;
	jabatanKepalaSkpd?: string;
	nipKepalaSkpd?: string;
	pangkatKepalaSkpd?: string;
};

export const FONT: Partial<Font> = { name: 'Arial', size: 10 };
export const CURRENCY_FORMAT = '#,##0;[Red](#,##0);"-"';

export const fillArray = (maxCollum: number, val: { [K: number]: unknown }, empty: string = '') =>
	Array.from({ length: maxCollum }, (_, i) => val[i + 1] ?? empty);

export type SetCellOptions = {
	align?: Alignment['horizontal'];
	vAlign?: Alignment['vertical'];
	wrapText?: boolean;
	shrinkToFit?: boolean;
	numFmt?: string;
	bold?: boolean;
};

export const populateCell = (
	row: Row,
	colNumber: number,
	value: CellValue,
	options: SetCellOptions = {}
) => {
	const cell = row.getCell(colNumber);
	cell.value = value;
	if (options.align) setHorizontal(cell, options.align);
	if (options.vAlign) setVertical(cell, options.vAlign);
	if (options.wrapText) cell.alignment = { ...cell.alignment, wrapText: options.wrapText };
	if (options.shrinkToFit) cell.alignment = { ...cell.alignment, shrinkToFit: options.shrinkToFit };

	if (options.numFmt) {
		cell.numFmt = options.numFmt;
	}

	if (options.bold) {
		cell.font = { ...cell.font, bold: true };
	}
	return cell;
};

export const generateSheetSettings = (params: {
	workbook: Workbook;
	lokasiTtd?: string | null;
	tanggalTtd?: string | null;
	namaTtd?: string | null;
	jabatanTtd?: string | null;
	nipTtd?: string | null;
	pangkatTtd?: string | null;
	kodeSkpd?: string | null;
	namaSkpd?: string | null;
	anggotaTapd?: LapRkaTapdAnggota[] | null;
	tahun?: number | null;
	withTapd?: boolean;
	daerah?: string | null;
}) => {
	const worksheet = params.workbook.addWorksheet('SETTINGS');

	worksheet.views = [{ showGridLines: false, showRowColHeaders: false }];

	const option = getLaporanRkaOption('rka');
	const firstRow = worksheet.addRow([undefined, 'MASTER DATA']);
	firstRow.height = 40;
	const cellMaster = firstRow.getCell(2);
	cellMaster.font = { ...FONT, bold: true, size: 16, color: { argb: 'FF2B2B2B' } };
	cellMaster.alignment = { horizontal: 'center' };
	cellMaster.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF' } };
	worksheet.mergeCellsWithoutStyle(firstRow.number, 2, firstRow.number, 5);

	const formattedDate = formatLongDate(params.tanggalTtd) || formatLongDate(new Date());

	const signerCity = params.lokasiTtd?.trim() || 'Lewoleba';
	const signerTitle = params.jabatanTtd?.trim() || params.namaSkpd || 'SKPD';

	const signerName = params.namaTtd?.trim() || '..................................................';

	const signerNip = params.nipTtd?.trim() || '..................................................';

	const signerPangkat = params.pangkatTtd?.trim() || '';
	const namaDaerah = params.daerah?.trim() || 'KABUPATEN LEMBATA';

	worksheet.columns = [
		{ key: 'blank1', width: 20.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'no', width: 5.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'key', width: 45.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'val', width: 45.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'extra1', width: 35.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'extra2', width: 15.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } }
	];

	for (let i = 1; i <= 20; i++) {
		const col = worksheet.getColumn(i);
		col.fill = { ...col.fill, type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2B2B2B' } };
		col.font = { ...col.font, color: { argb: 'FFB7DEE8' } };
	}
	const data: Array<[string, string | number]> = [
		['NAMA_DOKUMEN', option.title],
		['SINGKATAN_DOKUMEN', option.kode],
		['TAHUN', params.tahun || 0],
		['LOKASI_TTD', signerCity],
		['TANGGAL_TTD', formattedDate],
		['JABATAN_KEPALA', signerTitle],
		['NAMA_KEPALA', signerName],
		['NIP_KEPALA', signerNip],
		['PANGKAT_KEPALA', signerPangkat],
		['DAERAH', namaDaerah]
	];

	// let lastAddress: string = '';
	data.forEach(([key, val]) => {
		const row = worksheet.addRow([undefined, key, undefined, val]);
		worksheet.mergeCellsWithoutStyle(row.number, 2, row.number, 3);
		worksheet.mergeCellsWithoutStyle(row.number, 4, row.number, 5);
		row.height = 25;
		row.getCell(4).name = key;
		row.eachCell({ includeEmpty: true }, (cell, idx) => {
			if (idx === 4 || idx === 5) {
				cell.border = { bottom: { style: 'dotted', color: { argb: 'A9A9A9' } } };
				cell.protection = { locked: false };
				cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: undefined } };
				cell.font = { ...cell.font, color: { argb: undefined } };
			}
		});
	});

	if (params.withTapd !== false) {
		worksheet.addRow([]);
		const tapdTitleRow = worksheet.addRow([undefined, 'TIM ANGGARAN PEMERINTAH DAERAH']);
		worksheet.mergeCellsWithoutStyle(tapdTitleRow.number, 2, tapdTitleRow.number, 5);
		applyRowBorder({ includeEmpty: false, row: tapdTitleRow, isTitle: true });

		const tapdHeaderRow = worksheet.addRow([undefined, 'NO', 'NAMA', 'NIP', 'JABATAN']);
		applyRowBorder({ includeEmpty: false, row: tapdHeaderRow, isTitle: true });
		const tapdList = params.anggotaTapd?.length ? params.anggotaTapd : DEFAULT_TAPD_ANGGOTA;
		for (let idx = 0; idx < tapdList.length; idx++) {
			const member = tapdList[idx];
			const r = worksheet.addRow([
				undefined,
				idx + 1,
				member?.nama || 'Nama',
				member?.nip || 'NIP',
				member?.jabatan || 'JABATAN'
			]);
			applyRowBorder({
				includeEmpty: false,
				row: r,
				isFirstRow: idx === 0,
				isLastRow: idx === tapdList.length - 1
			});
			r.getCell(2).name = `NO_TAPD_${idx}`;
			r.getCell(3).name = `NAMA_TAPD_${idx}`;
			r.getCell(4).name = `NIP_TAPD_${idx}`;
			r.getCell(5).name = `JABATAN_TAPD_${idx}`;
			r.eachCell((cell) => {
				cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: undefined } };
				cell.font = { ...cell.font, color: { argb: undefined } };
				cell.protection = { locked: false };
			});
		}
	}

	worksheet.protect('', {
		deleteColumns: false,
		deleteRows: false,
		formatCells: true,
		formatColumns: true,
		formatRows: true,
		insertColumns: true,
		insertRows: true,
		selectLockedCells: false
	});
};

export const getGroupFormulaRange = ({
	items,
	currentIndex,
	startDataRow
}: {
	items: { group: number }[];
	currentIndex: number;
	startDataRow: number;
}): { nextIndex: number; endIndex: number; nextRow: number; endRow: number } | null => {
	const currentGroup = items[currentIndex]?.group ?? 1;
	const nextIndex = currentIndex + 1;
	const calculatedIndex =
		items.length > 0 && items[items.length - 1].group === 10 ? items.length - 2 : items.length - 1;

	const maxIndex = Math.max(0, calculatedIndex);
	let lastIndex = -1;

	for (let i = currentIndex + 1; i <= maxIndex; i++) {
		if (items[i].group <= currentGroup) {
			lastIndex = i;
			break;
		}
	}

	const endIndex = lastIndex === -1 ? maxIndex : lastIndex - 1;
	if (nextIndex > endIndex) return null;

	return { nextIndex, endIndex, nextRow: startDataRow + nextIndex, endRow: startDataRow + endIndex };
};

export const getGroupFormula = ({
	items,
	currentIndex,
	startDataRow,
	colLetter,
	formulaType = 'subtotal'
}: {
	items: { group: number }[];
	currentIndex: number;
	startDataRow: number;
	colLetter: string;
	formulaType?: 'sum' | 'subtotal';
}): string => {
	const bounds = getGroupFormulaRange({ items, currentIndex, startDataRow });
	if (!bounds) return '0';

	if (formulaType !== 'sum') {
		const range = `${colLetter}${bounds.nextRow}:${colLetter}${bounds.endRow}`;
		return `SUBTOTAL(9,${range})`;
	}

	const directChildRows: number[] = [];
	let minChildGroup = Number.POSITIVE_INFINITY;
	for (let k = bounds.nextIndex; k <= bounds.endIndex; k++) {
		const g = items[k].group;
		if (g <= minChildGroup) {
			minChildGroup = g;
			directChildRows.push(startDataRow + k);
		}
	}

	if (directChildRows.length === 0) return '0';

	const ranges: string[] = [];
	let runStart = directChildRows[0];
	let runEnd = directChildRows[0];
	for (let i = 1; i < directChildRows.length; i++) {
		const r = directChildRows[i];
		if (r === runEnd + 1) {
			runEnd = r;
		} else {
			ranges.push(
				runStart === runEnd
					? `${colLetter}${runStart}`
					: `${colLetter}${runStart}:${colLetter}${runEnd}`
			);
			runStart = r;
			runEnd = r;
		}
	}
	ranges.push(
		runStart === runEnd ? `${colLetter}${runStart}` : `${colLetter}${runStart}:${colLetter}${runEnd}`
	);

	return `SUM(${ranges.join(',')})`;
};

/**
 * Evaluates a single RKA Rincian leaf item total using the same arithmetic order as the Excel cell formula.
 */
export const calcRinciItemTotal = (item: LapRkaSubGiatRinciItem): number => {
	const volumeVal = item.volume?.length
		? item.volume.reduce((acc, v) => acc * (Number(v) || 0), 1)
		: 0;
	const hargaVal =
		typeof item.hargaSatuan === 'number'
			? item.hargaSatuan
			: parseFloat(String(item.hargaSatuan)) || 0;
	const pajakRate = (Number(item.pajak) || 0) / 100;
	const subtotal = hargaVal * volumeVal;
	return subtotal + subtotal * pajakRate;
};

/**
 * Builds a parent-row -> direct-children-rows map for RKA Rincian hierarchy.
 */
export const buildRinciChildrenMap = (
	rincian: LapRkaSubGiatRinciItem[] | undefined,
	startDataRow: number
): Map<number, number[]> => {
	const childrenMap = new Map<number, number[]>();
	const groupTrackers: Record<number, number> = {};

	rincian?.forEach((item, index) => {
		const r = startDataRow + index;
		childrenMap.set(r, []);

		if (item.group <= 6) {
			groupTrackers[item.group] = r;
			for (let lvl = item.group - 1; lvl >= 1; lvl--) {
				if (groupTrackers[lvl]) {
					childrenMap.get(groupTrackers[lvl])?.push(r);
					break;
				}
			}
		} else if (item.group === 7 || item.group === 8) {
			groupTrackers[item.group] = r;
			if (item.group === 7 && groupTrackers[6]) {
				childrenMap.get(groupTrackers[6])?.push(r);
			} else if (item.group === 8 && groupTrackers[7]) {
				childrenMap.get(groupTrackers[7])?.push(r);
			} else if (groupTrackers[6]) {
				childrenMap.get(groupTrackers[6])?.push(r);
			}
		} else if (item.group > 8 && item.group < 10) {
			const parentRow = groupTrackers[8] || groupTrackers[7] || groupTrackers[6];
			if (parentRow) childrenMap.get(parentRow)?.push(r);
		}
	});

	return childrenMap;
};

const isRinciHeaderGroup = (group: number) => group <= 8 || group === 10;

/**
 * Computes expected Excel formula results for every row in an RKA Rincian sheet.
 */
export const computeRinciJumlahResults = ({
	rincian,
	startDataRow,
	excelFormulaType,
	childrenMap
}: {
	rincian: LapRkaSubGiatRinciItem[] | undefined;
	startDataRow: number;
	excelFormulaType: 'sum' | 'subtotal';
	childrenMap: Map<number, number[]>;
}): { rowResults: Map<number, number>; rootHeaders: number[] } => {
	const rowResults = new Map<number, number>();
	if (!rincian || rincian.length === 0) return { rowResults, rootHeaders: [] };

	rincian.forEach((item, index) => {
		if (!isRinciHeaderGroup(item.group)) {
			rowResults.set(startDataRow + index, calcRinciItemTotal(item));
		}
	});

	for (let i = rincian.length - 1; i >= 0; i--) {
		const item = rincian[i];
		if (!isRinciHeaderGroup(item.group) || item.group === 10) continue;

		const currentRow = startDataRow + i;
		let total = 0;

		if (excelFormulaType === 'subtotal') {
			const bounds = getGroupFormulaRange({ items: rincian, currentIndex: i, startDataRow });
			if (bounds) {
				for (let k = bounds.nextIndex; k <= bounds.endIndex; k++) {
					if (!isRinciHeaderGroup(rincian[k].group)) {
						total += rowResults.get(startDataRow + k) ?? 0;
					}
				}
			}
		} else {
			const children = childrenMap.get(currentRow) ?? [];
			for (const childRow of children) {
				total += rowResults.get(childRow) ?? 0;
			}
		}

		rowResults.set(currentRow, total);
	}

	const nonTotalGroups = rincian.map((x) => x.group).filter((g) => g < 10);
	const minGroup = nonTotalGroups.length > 0 ? Math.min(...nonTotalGroups) : 1;
	const rootHeaders = Array.from(childrenMap.keys()).filter(
		(k) => rincian[k - startDataRow]?.group === minGroup
	);

	rincian.forEach((item, index) => {
		if (item.group === 10) {
			const sumTotal = rootHeaders.reduce((acc, r) => acc + (rowResults.get(r) ?? 0), 0);
			rowResults.set(startDataRow + index, sumTotal);
		}
	});

	return { rowResults, rootHeaders };
};

/**
 * Returns a map of kode -> evaluated total for RKA Rincian named-cell groups (group <= 3).
 */
export const getRinciGroupTotalsMap = (
	rincian: LapRkaSubGiatRinciItem[] | undefined,
	excelFormulaType: 'sum' | 'subtotal'
): Map<string, number> => {
	const totals = new Map<string, number>();
	if (!rincian || rincian.length <= 3) return totals;

	const startDataRow = 1;
	const childrenMap = buildRinciChildrenMap(rincian, startDataRow);
	const { rowResults } = computeRinciJumlahResults({
		rincian,
		startDataRow,
		excelFormulaType,
		childrenMap
	});

	rincian.forEach((item, index) => {
		if (item.group <= 3 && item.kode) {
			totals.set(item.kode, rowResults.get(startDataRow + index) ?? 0);
		}
	});

	return totals;
};

/**
 * Computes expected Excel formula results for every row in an RKA Pendapatan sheet.
 */
export const computePendapatanResults = (
	rincian: LapRkaPendapatanRinciItem[] | undefined,
	_excelFormulaType: 'sum' | 'subtotal'
): number[] => {
	if (!rincian || rincian.length === 0) return [];
	const results = rincian.map((item) =>
		item.group === 9 ? (item.volume || 0) * (item.nilai || 0) : 0
	);

	for (let i = rincian.length - 1; i >= 0; i--) {
		if (rincian[i].group === 9) continue;
		const bounds = getGroupFormulaRange({ items: rincian, currentIndex: i, startDataRow: 0 });
		if (!bounds) {
			results[i] = 0;
			continue;
		}
		let sum = 0;
		for (let k = bounds.nextIndex; k <= bounds.endIndex; k++) {
			if (rincian[k].group === 9) {
				sum += results[k];
			}
		}
		results[i] = sum;
	}

	return results;
};

export type SkpdSheetOptions = {
	hasRincianSheet?: boolean;
	hasPendapatanSheet?: boolean;
	excelFormulaType?: 'sum' | 'subtotal';
};

/**
 * Precomputes baseline totals by kode (4.* and 5.*) for RKA SKPD cells so they match
 * the evaluated IFERROR named-cell formulas across Pendapatan and Rincian sheets.
 */
export const buildSkpdBaselineByKode = ({
	dataSubGiat,
	dataPendapatan,
	options
}: {
	dataSubGiat: LapRkaSubGiat;
	dataPendapatan: LapRkaPendapatan;
	options?: SkpdSheetOptions;
}): Map<string, number> => {
	const {
		hasRincianSheet = true,
		hasPendapatanSheet = true,
		excelFormulaType = 'subtotal'
	} = options || {};
	const baselineMap = new Map<string, number>();

	if (hasRincianSheet) {
		for (const sub of dataSubGiat.subKegiatanList || []) {
			const groupTotals = getRinciGroupTotalsMap(sub.rincian, excelFormulaType);
			for (const [kode, val] of groupTotals.entries()) {
				baselineMap.set(kode, (baselineMap.get(kode) ?? 0) + val);
			}
		}
	}

	if (hasPendapatanSheet) {
		const pendRincian = dataPendapatan.rincian || [];
		const pendResults = computePendapatanResults(pendRincian, excelFormulaType);
		pendRincian.forEach((item, index) => {
			if (item.group <= 3 && item.kode) {
				baselineMap.set(item.kode, pendResults[index] ?? 0);
			}
		});
	}

	return baselineMap;
};

/**
 * Adds Excel conditional formatting on a target "jumlah" cell to highlight increases (light red)
 * and decreases (light green) compared to its initial exported value.
 */
export const addJumlahConditionalFormatting = (ws: Worksheet, cell: Cell) => {
	const rawValue = typeof cell.value === 'number' ? cell.value : Number(cell.result ?? 0);
	const baselineValue =
		Number.isFinite(rawValue) && !Object.is(rawValue, -0) ? Number(rawValue.toFixed(2)) : 0;

	ws.addConditionalFormatting({
		ref: cell.address,
		rules: [
			{
				type: 'cellIs',
				operator: 'greaterThan',
				formulae: [baselineValue + 0.01],
				priority: 1,
				style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFC7CE' } } }
			},
			{
				type: 'cellIs',
				operator: 'lessThan',
				formulae: [baselineValue - 0.01],
				priority: 2,
				style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFC6EFCE' } } }
			}
		]
	});
};

/**
 * Sets left-aligned italic label (truncated at 150 chars) and right-aligned bold page number on oddFooter.
 */
export const applyWorksheetFooter = (ws: Worksheet, rawFooter: string) => {
	let footer = rawFooter.trim();
	if (footer.length > 150) {
		footer = `${footer.substring(0, 150)}...`;
	}
	// Escape literal '&' in data so Excel does not parse it as a header/footer formatting code.
	const escapedFooter = footer.replace(/&/g, '&&');
	ws.headerFooter.oddFooter = `&L&"Arial"&9&I${escapedFooter}&R&"Arial"&9&B- &P -`;
};

export const getSubTotalFormula = (
	items: { group: number }[],
	currentIndex: number,
	startDataRow: number,
	colLetter: string
): string =>
	getGroupFormula({ items, currentIndex, startDataRow, colLetter, formulaType: 'subtotal' });

export const formatNumberVal = (val: number): string => {
	if (!val) return '0,00';
	return new Intl.NumberFormat('id-ID', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(val);
};

type SetPageSetupParams = {
	worksheet: Worksheet;
	headerStartRow?: number;
	headerEndRow?: number;
	lastColumn?: number;
	orientation?: 'portrait' | 'landscape';
	setViews?: boolean;
	blackAndWhite?: boolean;
	footerText?: string;
};

export const setPageSetup = (params: SetPageSetupParams) => {
	const {
		worksheet,
		headerStartRow,
		headerEndRow,
		lastColumn,
		orientation,
		blackAndWhite = true,
		setViews = true,
		footerText
	} = params;
	const _headerEndRow = headerEndRow || headerStartRow;
	if (setViews) worksheet.views = [{ state: 'normal', showGridLines: false }];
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
		blackAndWhite: blackAndWhite,
		paperSize: 9,
		margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.2, footer: 0.2 },
		printTitlesRow: `${headerStartRow}:${_headerEndRow}`,
		printArea: printArea,
		horizontalCentered: true
	};
	if (footerText) {
		applyWorksheetFooter(worksheet, footerText);
	}
	return worksheet;
};

export const renderPembahasanAndTapd = ({
	ws,
	tapdCount,
	cols
}: {
	ws: Worksheet;
	tapdCount: number;
	cols: { ttd: number; nama: number; nip: number; jabatan: number; last: number };
}) => {
	const rPemb = ws.addRow(fillArray(cols.last, { 1: 'Pembahasan', 3: ':' }, ''));
	const rTgl = ws.addRow(fillArray(cols.last, { 1: 'Tanggal', 3: ':' }, ''));
	const rCat = ws.addRow(fillArray(cols.last, { 1: 'Catatan', 3: ':' }, ''));
	[rPemb, rTgl, rCat].forEach((r, i) => {
		applyRowBorder({ row: r, isFirstRow: i === 0, isLastRow: false });
		ws.mergeCellsWithoutStyle(r.number, 1, r.number, 2);
		ws.mergeCellsWithoutStyle(r.number, 4, r.number, cols.last);
	});
	['1.', '2.', 'dst.'].forEach((t, i) => {
		const r = ws.addRow(fillArray(cols.last, { 1: t }, ''));
		ws.mergeCellsWithoutStyle(r.number, 2, r.number, cols.last);
		applyRowBorder({ row: r, isFirstRow: false, isLastRow: i === 2 });
	});
	ws.addRow([]);

	const h1 = ws.addRow(['TIM ANGGARAN PEMERINTAH DAERAH']);
	h1.font = { ...FONT, bold: true };
	ws.mergeCellsWithoutStyle(h1.number, 1, h1.number, cols.last);
	applyRowBorder({ row: h1, isHeader: true, isFirstRow: true, isLastRow: false });

	const h2 = ws.addRow([]);
	h2.getCell(1).value = 'NO.';
	h2.getCell(cols.nama).value = 'NAMA';
	h2.getCell(cols.nip).value = 'NIP';
	h2.getCell(cols.jabatan).value = 'JABATAN';
	h2.getCell(cols.ttd).value = 'Tanda Tangan';

	ws.mergeCellsWithoutStyle(h2.number, 2, h2.number, cols.nip - 1);
	ws.mergeCellsWithoutStyle(h2.number, cols.nip, h2.number, cols.jabatan - 1);
	ws.mergeCellsWithoutStyle(h2.number, cols.jabatan, h2.number, cols.ttd - 1);
	ws.mergeCellsWithoutStyle(h2.number, cols.ttd, h2.number, cols.last);
	applyRowBorder({ row: h2, isHeader: true, isFirstRow: false });

	for (let idx = 0; idx < tapdCount; idx++) {
		const r = ws.addRow(
			fillArray(
				cols.last,
				{
					1: { formula: `=IFERROR(NO_TAPD_${idx}, "-")` },
					[cols.nama]: { formula: `=IFERROR(NAMA_TAPD_${idx}, "-")` },
					[cols.nip]: { formula: `=IFERROR(NIP_TAPD_${idx}, "-")` },
					[cols.jabatan]: { formula: `=IFERROR(JABATAN_TAPD_${idx}, "-")` },
					[cols.ttd]: ''
				},
				''
			)
		);

		ws.mergeCellsWithoutStyle(r.number, 2, r.number, cols.nip - 1);
		ws.mergeCellsWithoutStyle(r.number, cols.nip, r.number, cols.jabatan - 1);
		ws.mergeCellsWithoutStyle(r.number, cols.jabatan, r.number, cols.ttd - 1);
		ws.mergeCellsWithoutStyle(r.number, cols.ttd, r.number, cols.last);

		applyRowBorder({ row: r, isFirstRow: idx === 0, isLastRow: idx === tapdCount - 1 });
		setHorizontal(r.getCell(1), 'center');
		setHorizontal(r.getCell(cols.nama), 'left');
		setHorizontal(r.getCell(cols.nip), 'center');
		setHorizontal(r.getCell(cols.jabatan), 'left');
		r.height = 30;
	}

	ws.addRow([]);
};

export const renderTtdKepala = (ws: Worksheet, cols: { start: number; last: number }) => {
	const rCity = ws.addRow([]);
	const cCity = ws.getCell(rCity.number, cols.start);
	cCity.value = { formula: `=LOKASI_TTD & ", " & TANGGAL_TTD` };
	setHorizontal(cCity, 'center');
	setVertical(cCity, 'middle');
	ws.mergeCellsWithoutStyle(rCity.number, cols.start, rCity.number, cols.last);

	const rTitle = ws.addRow([]);
	ws.mergeCellsWithoutStyle(rTitle.number, cols.start, rTitle.number, cols.last);
	const cTitle = ws.getCell(rTitle.number, cols.start);
	cTitle.value = { formula: `=JABATAN_KEPALA` };
	cTitle.font = { ...FONT, bold: true };
	setHorizontal(cTitle, 'center');
	setVertical(cTitle, 'middle');

	ws.addRow([]);
	ws.addRow([]);
	ws.addRow([]);

	const rName = ws.addRow([]);
	ws.mergeCellsWithoutStyle(rName.number, cols.start, rName.number, cols.last);
	const cName = rName.getCell(cols.start);
	cName.value = { formula: `=NAMA_KEPALA` };
	cName.font = { ...FONT, bold: true, underline: true };
	setHorizontal(cName, 'center');
	setVertical(cName, 'middle');

	const rNip = ws.addRow([]);
	ws.mergeCellsWithoutStyle(rNip.number, cols.start, rNip.number, cols.last);
	const cNip = rNip.getCell(cols.start);
	cNip.value = { formula: `"NIP " & NIP_KEPALA` };
	setHorizontal(cNip, 'center');
	setVertical(cNip, 'middle');
	return ws.addRow([]).number;
};

export const renderFormulirHeader = async ({
	ws,
	cols,
	rightCol,
	lastCol,
	title = 'BELANJA'
}: {
	ws: Worksheet;
	cols: Record<string, Partial<Column>>;
	rightCol: number;
	lastCol: number;
	title?: string;
}) => {
	const columns = Object.values(cols);
	ws.columns = columns;

	const row = ws.addRow(
		fillArray(
			lastCol,
			{
				1: {
					formula: `UPPER(NAMA_DOKUMEN & CHAR(10) & "SATUAN KERJA PERANGKAT DAERAH" & CHAR(10) & DAERAH & " TAHUN ANGGARAN " & TAHUN)`
				},
				[rightCol]: {
					formula: `"FORMULIR" & CHAR(10) & SINGKATAN_DOKUMEN & "-${title}" & CHAR(10) & "SKPD"`
				}
			},
			''
		)
	);

	ws.mergeCellsWithoutStyle(row.number, 1, row.number, rightCol - 1);
	ws.mergeCellsWithoutStyle(row.number, rightCol, row.number, lastCol);
	applyRowBorder({ row, isTitle: true, wrap: true });
	row.height = 45;
	return ws.addRow([]).number;
};
