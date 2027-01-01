import type { Worksheet } from 'exceljs';

import { applyRowBorder, sanitizeCellName } from '@/shared/utils/excel';
import type { LapRkaSubGiatRinciItem } from '../../../types';
import {
	addJumlahConditionalFormatting,
	buildRinciChildrenMap,
	CURRENCY_FORMAT,
	computeRinciJumlahResults,
	getGroupFormula
} from '../helpers';
import { RKA_RINCI_MURNI_COLS as COLS } from './columns';

export const renderHeaderTableMurni = (ws: Worksheet) => {
	ws.addRow([]);

	const headerRow1 = ws.addRow([]);
	ws.getCell(headerRow1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(headerRow1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(headerRow1.number, COLS.koefisien.number).value = 'Rincian Perhitungan';
	ws.getCell(headerRow1.number, COLS.jumlah.number).value = 'Jumlah\n(Rp)';

	const headerRow2 = ws.addRow([]);
	ws.getCell(headerRow2.number, COLS.koefisien.number).value = 'Koefisien';
	ws.getCell(headerRow2.number, COLS.satuan.number).value = 'Satuan';
	ws.getCell(headerRow2.number, COLS.harga.number).value = 'Harga';
	ws.getCell(headerRow2.number, COLS.pajak.number).value = 'PPN';

	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.kode1.number,
		headerRow2.number,
		COLS.kode3.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.uraian.number,
		headerRow2.number,
		COLS.uraian.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.koefisien.number,
		headerRow1.number,
		COLS.pajak.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.jumlah.number,
		headerRow2.number,
		COLS.jumlah.number
	);

	applyRowBorder({
		row: headerRow1,
		isHeader: true,
		isFirstRow: true,
		isLastRow: false,
		wrap: [COLS.jumlah.number]
	});
	applyRowBorder({ row: headerRow2, isHeader: true, isFirstRow: false, isLastRow: true });
	return { startHeaderRow: headerRow1.number, endHeaderRow: headerRow2.number };
};

type RenderBodyTableParams = {
	ws: Worksheet;
	rincian?: LapRkaSubGiatRinciItem[];
	numGiat: number;
	startDataRow: number;
	excelFormulaType: 'sum' | 'subtotal';
};

export const renderBodyTableMurni = async (params: RenderBodyTableParams) => {
	const { ws, rincian, numGiat, startDataRow, excelFormulaType } = params;
	const formulaType = excelFormulaType;

	const childrenMap = buildRinciChildrenMap(rincian, startDataRow);
	const { rowResults, rootHeaders } = computeRinciJumlahResults({
		rincian,
		startDataRow,
		excelFormulaType,
		childrenMap
	});

	const buildSumFormula = (col: string, rowIdx: number, currentIndex: number): string => {
		if (formulaType === 'subtotal') {
			return getGroupFormula({
				items: rincian || [],
				currentIndex,
				startDataRow,
				colLetter: col,
				formulaType: 'subtotal'
			});
		}
		const children = childrenMap.get(rowIdx);
		if (!children || children.length === 0) return '0';
		const parts = children.map((cr) => `${col}${cr}`);
		return `SUM(${parts.join(',')})`;
	};

	rincian?.forEach((item, index) => {
		const currentRow = startDataRow + index;
		const isHeaderGroup = item.group <= 8 || item.group === 10;
		let uraianText = item.uraian;
		if (item.group === 7) {
			uraianText = `[ # ] ${item.uraian}${item.namaDana ? `\nSumber Dana : ${item.namaDana}` : ''}`;
		} else if (item.group === 8) {
			uraianText = `[ - ] ${item.uraian}`;
		} else if (item.spek) {
			uraianText = `${item.uraian}\nSpesifikasi : ${item.spek}`;
		}

		const row = ws.addRow([]);
		ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode3.number);

		if (isHeaderGroup && item.group <= 6) {
			row.getCell(COLS.kode1.number).value = item.kode || '';
		}

		row.getCell(COLS.uraian.number).value = uraianText;

		if (!isHeaderGroup) {
			const volFormula = item.volume?.length ? `=${item.volume?.join('*') || 0}` : '=0';
			const hrgNum =
				typeof item.hargaSatuan === 'number'
					? item.hargaSatuan
					: parseFloat(String(item.hargaSatuan)) || 0;
			const ppn = item.pajak || 0;

			row.getCell(COLS.koefisien.number).value = { formula: volFormula };
			row.getCell(COLS.satuan.number).value = item.satuan || '-';
			row.getCell(COLS.harga.number).value = hrgNum;
			row.getCell(COLS.pajak.number).value = ppn / 100;
			row.getCell(COLS.jumlah.number).value = {
				formula: `=(${COLS.harga.letter}${currentRow}*${COLS.koefisien.letter}${currentRow})+((${COLS.koefisien.letter}${currentRow}*${COLS.harga.letter}${currentRow})*${COLS.pajak.letter}${currentRow})`,
				result: rowResults.get(currentRow) ?? 0
			};
		} else {
			ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.pajak.number);
			row.getCell(COLS.jumlah.number).value = {
				formula: buildSumFormula(COLS.jumlah.letter, currentRow, index),
				result: rowResults.get(currentRow) ?? 0
			};
		}

		const totalRincian = rincian?.length || 1;
		const isFirstRow = index === 0;
		const isLastRow = index === totalRincian - 1;
		applyRowBorder({
			row,
			bold: isHeaderGroup,
			isFirstRow,
			isLastRow,
			wrap: [COLS.uraian.number, COLS.satuan.number]
		});

		[COLS.kode1.number, COLS.uraian.number, COLS.satuan.number].forEach((c) => {
			ws.getCell(row.number, c).numFmt = '@';
		});

		ws.getCell(row.number, COLS.pajak.number).numFmt = '0.00%';

		[COLS.harga.number, COLS.jumlah.number].forEach((c) => {
			const cell = ws.getCell(row.number, c);
			cell.numFmt = CURRENCY_FORMAT;
		});

		if (item.group === 10) {
			const sumI =
				rootHeaders.length > 0
					? `SUM(${rootHeaders.map((r) => `${COLS.jumlah.letter}${r}`).join(',')})`
					: '0';
			row.getCell(COLS.jumlah.number).value = {
				formula: sumI,
				result: rowResults.get(currentRow) ?? 0
			};
		}

		addJumlahConditionalFormatting(ws, row.getCell(COLS.jumlah.number));

		if (item.group <= 3 || item.group === 10) {
			const suffix = item.group === 10 ? 'jmlBlSub' : item.kode;
			row.getCell(COLS.jumlah.letter).name = sanitizeCellName({ idx: numGiat, suffix });
		}
	});
	return ws.addRow([]).number;
};
