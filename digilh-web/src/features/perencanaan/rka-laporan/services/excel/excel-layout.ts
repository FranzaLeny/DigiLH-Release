import type { Alignment, Cell, CellValue, Column, Font, Row, Worksheet } from 'exceljs';

import { applyRowBorder, setHorizontal, setVertical } from '@/shared/utils/excel';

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
