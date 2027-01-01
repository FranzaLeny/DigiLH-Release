import type { Worksheet } from 'exceljs';

import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import type { LapRkaSubGiatRinciItem } from '../../../types';
import {
	addJumlahConditionalFormatting,
	buildRinciChildrenMap,
	CURRENCY_FORMAT,
	computeRinciJumlahResults,
	getGroupFormula
} from '../helpers';
import { RKA_RINCI_PERUBAHAN_COLS as COLS } from './columns';

export const renderHeaderTablePerubahan = (ws: Worksheet) => {
	const headerRow1 = ws.addRow([]);
	ws.getCell(headerRow1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(headerRow1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(headerRow1.number, COLS.volumeMurni.number).value = 'Rincian Perhitungan';
	ws.getCell(headerRow1.number, COLS.selisih.number).value = 'Bertambah\n(Berkurang)';

	const headerRow2 = ws.addRow([]);
	ws.getCell(headerRow2.number, COLS.volumeMurni.number).value = 'Sebelum';
	ws.getCell(headerRow2.number, COLS.volume.number).value = 'Sesudah';

	const headerRow3 = ws.addRow([]);
	ws.getCell(headerRow3.number, COLS.volumeMurni.number).value = 'Koefisien';
	ws.getCell(headerRow3.number, COLS.satuanMurni.number).value = 'Satuan';
	ws.getCell(headerRow3.number, COLS.hargaMurni.number).value = 'Harga';
	ws.getCell(headerRow3.number, COLS.pajakMurni.number).value = 'PPN';
	ws.getCell(headerRow3.number, COLS.jumlahMurni.number).value = 'Jumlah\n(Rp)';
	ws.getCell(headerRow3.number, COLS.volume.number).value = 'Koefisien';
	ws.getCell(headerRow3.number, COLS.satuan.number).value = 'Satuan';
	ws.getCell(headerRow3.number, COLS.harga.number).value = 'Harga';
	ws.getCell(headerRow3.number, COLS.pajak.number).value = 'PPN';
	ws.getCell(headerRow3.number, COLS.jumlah.number).value = 'Jumlah\n(Rp)';

	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.kode1.number,
		headerRow3.number,
		COLS.kode3.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.uraian.number,
		headerRow3.number,
		COLS.uraian.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.volumeMurni.number,
		headerRow1.number,
		COLS.jumlahMurni.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.volume.number,
		headerRow1.number,
		COLS.jumlah.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.selisih.number,
		headerRow3.number,
		COLS.selisih.number
	);

	ws.mergeCellsWithoutStyle(
		headerRow2.number,
		COLS.volumeMurni.number,
		headerRow2.number,
		COLS.jumlahMurni.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow2.number,
		COLS.volume.number,
		headerRow2.number,
		COLS.jumlah.number
	);
	[headerRow1, headerRow2, headerRow3].forEach((row, i) => {
		const isFirstRow = i === 0;
		const isLastRow = i === [headerRow1, headerRow2, headerRow3].length - 1;
		applyRowBorder({
			row,
			isHeader: true,
			isFirstRow,
			isLastRow,
			wrap: [COLS.selisih.number, COLS.jumlahMurni.number, COLS.jumlah.number]
		});
	});
	return { startHeaderRow: headerRow1.number, endHeaderRow: headerRow3.number };
};

type RenderBodyTableParams = {
	ws: Worksheet;
	rincian: LapRkaSubGiatRinciItem[];
	numSubGiat: number;
	startDataRow: number;
	excelFormulaType: 'sum' | 'subtotal';
	isMurni: boolean;
};

export const renderBodyTablePerubahan = async (params: RenderBodyTableParams) => {
	const { ws, rincian, numSubGiat, startDataRow, excelFormulaType, isMurni } = params;

	const childrenMap = buildRinciChildrenMap(rincian, startDataRow);
	const { rowResults, rootHeaders } = computeRinciJumlahResults({
		rincian,
		startDataRow,
		excelFormulaType,
		childrenMap
	});

	const buildSumFormula = (col: string, rowIdx: number, currentIndex: number): string => {
		if (excelFormulaType === 'subtotal') {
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
			const volMurni = isMurni ? item.koefisien : item.koefisienMurni;
			const hrgMurni = isMurni ? item.hargaSatuan : item.hargaSatuanMurni;
			const jmlMurni = isMurni ? item.totalHarga : item.totalHargaMurni;
			const ppnMurni = isMurni ? item.pajak : item.pajakMurni;
			const satMurni = isMurni ? item.satuan : item.satuanMurni;

			row.getCell(COLS.volumeMurni.number).value = volMurni;
			row.getCell(COLS.satuanMurni.number).value = satMurni;
			row.getCell(COLS.hargaMurni.number).value = hrgMurni;
			row.getCell(COLS.pajakMurni.number).value = (ppnMurni || 0) / 100;
			row.getCell(COLS.jumlahMurni.number).value = jmlMurni;
			const volFormula = item.volume?.length ? `=${item.volume?.join('*') || 0}` : '=0';
			const hrgNum =
				typeof item.hargaSatuan === 'number'
					? item.hargaSatuan
					: parseFloat(String(item.hargaSatuan)) || 0;
			const ppn = item.pajak || 0;
			row.getCell(COLS.volume.number).value = { formula: volFormula };
			row.getCell(COLS.satuan.number).value = item.satuan;
			row.getCell(COLS.harga.number).value = hrgNum;
			row.getCell(COLS.pajak.number).value = ppn / 100;
			row.getCell(COLS.jumlah.number).value = {
				formula: `=(${COLS.harga.letter}${currentRow}*${COLS.volume.letter}${currentRow})+((${COLS.volume.letter}${currentRow}*${COLS.harga.letter}${currentRow})*${COLS.pajak.letter}${currentRow})`,
				result: rowResults.get(currentRow) ?? 0
			};
			row.getCell(COLS.selisih.number).value = {
				formula: `=${COLS.jumlah.letter}${currentRow}-${COLS.jumlahMurni.letter}${currentRow}`
			};
		} else {
			ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.pajakMurni.number);
			ws.mergeCellsWithoutStyle(row.number, COLS.volume.number, row.number, COLS.pajak.number);

			row.getCell(COLS.jumlahMurni.number).value = {
				formula: buildSumFormula(COLS.jumlahMurni.letter, currentRow, index)
			};
			row.getCell(COLS.jumlah.number).value = {
				formula: buildSumFormula(COLS.jumlah.letter, currentRow, index),
				result: rowResults.get(currentRow) ?? 0
			};
			row.getCell(COLS.selisih.number).value = {
				formula: `=${COLS.jumlah.letter}${currentRow}-${COLS.jumlahMurni.letter}${currentRow}`
			};
		}
		const isFirstRow = index === 0;
		const isLastRow = index === rincian.length - 1;
		applyRowBorder({
			row,
			bold: isHeaderGroup,
			isFirstRow,
			isLastRow,
			wrap: [COLS.satuanMurni.number, COLS.satuan.number, COLS.uraian.number]
		});

		[
			COLS.kode1.number,
			COLS.uraian.number,
			COLS.volumeMurni.number,
			COLS.satuanMurni.number,
			COLS.satuan.number
		].forEach((c) => {
			ws.getCell(row.number, c).numFmt = '@';
		});

		const pajakCell = ws.getCell(row.number, COLS.pajak.number);
		pajakCell.numFmt = '0.00%';
		setHorizontal(pajakCell, 'right');

		const pajakMurniCell = ws.getCell(row.number, COLS.pajakMurni.number);
		pajakMurniCell.numFmt = '0.00%';
		setHorizontal(pajakMurniCell, 'right');

		const volumeCell = ws.getCell(row.number, COLS.volume.number);
		volumeCell.numFmt = '#,##0.##';
		setHorizontal(volumeCell, 'right');

		[
			COLS.hargaMurni.number,
			COLS.harga.number,
			COLS.jumlahMurni.number,
			COLS.jumlah.number,
			COLS.selisih.number
		].forEach((cell) => {
			const c = ws.getCell(row.number, cell);
			c.numFmt = CURRENCY_FORMAT;
			setHorizontal(c, 'right');
		});

		if (item.group === 10) {
			const sumI =
				rootHeaders.length > 0
					? `SUM(${rootHeaders.map((r) => `${COLS.jumlahMurni.letter}${r}`).join(',')})`
					: '0';
			const sumN =
				rootHeaders.length > 0
					? `SUM(${rootHeaders.map((r) => `${COLS.jumlah.letter}${r}`).join(',')})`
					: '0';
			row.getCell(COLS.jumlahMurni.number).value = { formula: sumI };
			row.getCell(COLS.jumlah.number).value = {
				formula: sumN,
				result: rowResults.get(currentRow) ?? 0
			};
		}

		addJumlahConditionalFormatting(ws, row.getCell(COLS.jumlah.number));

		if (item.group <= 3 || item.group === 10) {
			const suffix = item.group === 10 ? 'jmlBlSub' : item.kode;
			row.getCell(COLS.jumlahMurni.letter).name = sanitizeCellName({
				isSblm: true,
				idx: numSubGiat,
				suffix
			});
			row.getCell(COLS.jumlah.letter).name = sanitizeCellName({ idx: numSubGiat, suffix });
		}
	});
	return ws.addRow([]).number;
};
