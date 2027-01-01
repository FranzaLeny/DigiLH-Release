import type { Worksheet } from 'exceljs';

import { applyRowBorder, setHorizontal } from '@/shared/utils/excel';
import type { LaporanSpjItem } from '../../../types';
import type { SpjExcelSettings, SpjFlatRow } from '../../../types/excel';
import { BULAN_NAMES, getSpjGroupFormula } from '../helpers';
import { COLS, CURRENCY_FORMAT, fillSpjMoths } from './shared';

export const renderHeaderTable = (ws: Worksheet) => {
	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(h1.number, COLS.anggaran.number).value = 'Jumlah Anggaran';
	ws.getCell(h1.number, COLS.lsGajiSblm.number).value = 'SPJ - LS Gaji';
	ws.getCell(h1.number, COLS.lsBarangSblm.number).value = 'SPJ - LS Barang & Jasa';
	ws.getCell(h1.number, COLS.upGuTuSblm.number).value = 'SPJ - UP/GU/TU';
	ws.getCell(h1.number, COLS.jumlahSpj.number).value = 'Jumlah SPJ (LS + UP/GU/TU) s.d Bulan ini';
	ws.getCell(h1.number, COLS.sisaPagu.number).value = 'Sisa Pagu Anggaran';

	const h2 = ws.addRow([]);
	ws.getCell(h2.number, COLS.lsGajiSblm.number).value = 's.d. Bulan Lalu';
	ws.getCell(h2.number, COLS.lsGajiIni.number).value = 'Bulan Ini';
	ws.getCell(h2.number, COLS.lsGajiSd.number).value = 's.d. Bulan Ini';
	ws.getCell(h2.number, COLS.lsBarangSblm.number).value = 's.d. Bulan Lalu';
	ws.getCell(h2.number, COLS.lsBarangIni.number).value = 'Bulan Ini';
	ws.getCell(h2.number, COLS.lsBarangSd.number).value = 's.d. Bulan Ini';
	ws.getCell(h2.number, COLS.upGuTuSblm.number).value = 's.d. Bulan Lalu';
	ws.getCell(h2.number, COLS.upGuTuIni.number).value = 'Bulan Ini';
	ws.getCell(h2.number, COLS.upGuTuSd.number).value = 's.d. Bulan Ini';

	const h3 = ws.addRow([]);
	ws.getCell(h3.number, COLS.kode1.number).value = '1';
	ws.getCell(h3.number, COLS.uraian.number).value = '2';
	ws.getCell(h3.number, COLS.anggaran.number).value = '3';
	ws.getCell(h3.number, COLS.lsGajiSblm.number).value = '4';
	ws.getCell(h3.number, COLS.lsGajiIni.number).value = '5';
	ws.getCell(h3.number, COLS.lsGajiSd.number).value = '6 = (4+5)';
	ws.getCell(h3.number, COLS.lsBarangSblm.number).value = '7';
	ws.getCell(h3.number, COLS.lsBarangIni.number).value = '8';
	ws.getCell(h3.number, COLS.lsBarangSd.number).value = '9 = (7+8)';
	ws.getCell(h3.number, COLS.upGuTuSblm.number).value = '10';
	ws.getCell(h3.number, COLS.upGuTuIni.number).value = '11';
	ws.getCell(h3.number, COLS.upGuTuSd.number).value = '12 = (10+11)';
	ws.getCell(h3.number, COLS.jumlahSpj.number).value = '13 = (6+9+12)';
	ws.getCell(h3.number, COLS.sisaPagu.number).value = '14 = (3-13)';

	// Merges
	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h2.number, COLS.kode6.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h2.number, COLS.uraian.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.anggaran.number, h2.number, COLS.anggaran.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.lsGajiSblm.number, h1.number, COLS.lsGajiSd.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.lsBarangSblm.number, h1.number, COLS.lsBarangSd.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.upGuTuSblm.number, h1.number, COLS.upGuTuSd.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.jumlahSpj.number, h2.number, COLS.jumlahSpj.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.sisaPagu.number, h2.number, COLS.sisaPagu.number);

	// Number row merges
	ws.mergeCellsWithoutStyle(h3.number, COLS.kode1.number, h3.number, COLS.kode6.number);

	applyRowBorder({ row: h1, isHeader: true, isFirstRow: true, isLastRow: false, wrap: true });
	applyRowBorder({ row: h2, isHeader: true, isFirstRow: false, isLastRow: false, wrap: true });
	applyRowBorder({ row: h3, isHeader: true, isFirstRow: false, isLastRow: true });

	return { headerStart: h1.number, headerEnd: h3.number };
};

const outlineLevel = [0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 5, 0, 0, 0, 0];

export const renderBodyTable = ({
	ws,
	flatData,
	dataStartRow,
	bulanIdx,
	settings,
	summaryRows
}: {
	ws: Worksheet;
	flatData: SpjFlatRow[];
	dataStartRow: number;
	bulanIdx: number;
	settings?: SpjExcelSettings;
	summaryRows: SpjFlatRow[];
}) => {
	// Add empty summary rows that mimic the reference Excel (Row 4-8)
	// We'll use simple sum of leaf rows
	const startSpjRow = dataStartRow + summaryRows.length;
	const lastSpjRow = startSpjRow + flatData.length - 2;
	summaryRows.forEach((summary, idx) => {
		const row = ws.addRow([]);

		summary.kodeSegments?.forEach((seg, i) => {
			if (seg) ws.getCell(row.number, COLS.kode1.number + i).value = seg;
		});

		ws.getCell(row.number, COLS.uraian.number).value = summary.uraian;
		const kodeParts = summary.kodeSegments?.filter((d) => !!d);
		if (flatData.length > 0) {
			const colLetters = [
				COLS.anggaran,
				COLS.lsGajiSblm,
				COLS.lsGajiIni,
				COLS.lsGajiSd,
				COLS.lsBarangSblm,
				COLS.lsBarangIni,
				COLS.lsBarangSd,
				COLS.upGuTuSblm,
				COLS.upGuTuIni,
				COLS.upGuTuSd,
				COLS.jumlahSpj,
				COLS.sisaPagu
			];
			const kodeLeter = [
				COLS.kode1.letter,
				COLS.kode2.letter,
				COLS.kode3.letter,
				COLS.kode4.letter,
				COLS.kode5.letter,
				COLS.kode6.letter
			];

			colLetters.forEach((col) => {
				if (kodeParts.length >= 3) {
					let kriteria = ``;
					for (let i = 1; i <= kodeParts.length; i++) {
						kriteria += `,${kodeLeter[i - 1]}${startSpjRow}:${kodeLeter[i - 1]}${lastSpjRow},${kodeLeter[i - 1]}${row.number}`;

						if (i === kodeParts.length) {
							kriteria += `,${kodeLeter[i]}${startSpjRow}:${kodeLeter[i]}${lastSpjRow},""`;
						}
					}

					const sumFormula = `=SUMIFS(${col.letter}${startSpjRow}:${col.letter}${lastSpjRow}${kriteria})`;
					const cell = ws.getCell(row.number, col.number);
					cell.value = { formula: sumFormula };
					cell.numFmt = CURRENCY_FORMAT;
					setHorizontal(cell, 'right');
					applyRowBorder({ row, isFirstRow: false, isLastRow: false, wrap: [COLS.uraian.number] });
				} else {
					const formula = getSpjGroupFormula({
						items: summaryRows,
						currentIndex: idx,
						startDataRow: dataStartRow,
						colLetter: col.letter,
						formulaType: settings?.excelFormulaType
					});
					const cell = ws.getCell(row.number, col.number);
					cell.value = { formula: formula };
					cell.numFmt = CURRENCY_FORMAT;
					setHorizontal(cell, 'right');
					applyRowBorder({
						row,
						isFirstRow: false,
						bold: true,
						isLastRow: false,
						wrap: [COLS.uraian.number]
					});
				}
			});
		}
	});
	flatData.forEach((item, index) => {
		const r = ws.addRow([]);
		const rowIndex = r.number;
		const isLastRow = index === flatData.length - 1;
		const rOutuline = outlineLevel[item.group];
		if (rOutuline > 0) r.outlineLevel = rOutuline;

		if (!isLastRow) {
			item.kodeSegments.forEach((seg, i) => {
				if (seg) ws.getCell(rowIndex, COLS.kode1.number + i).value = seg;
			});
			ws.getCell(rowIndex, COLS.uraian.number).value = item.uraian;
		} else {
			ws.getCell(rowIndex, COLS.kode1.number).value = item.uraian;
		}

		if (item.isLeaf) {
			ws.getCell(rowIndex, COLS.anggaran.number).value = item.pagu;

			fillSpjMoths({ ws, rIdx: rowIndex, item, bulanIdx, calculateSisa: true });
		} else {
			// Group Row Formulas
			const colLetters = [
				COLS.anggaran,
				COLS.lsGajiSblm,
				COLS.lsGajiIni,
				COLS.lsGajiSd,
				COLS.lsBarangSblm,
				COLS.lsBarangIni,
				COLS.lsBarangSd,
				COLS.upGuTuSblm,
				COLS.upGuTuIni,
				COLS.upGuTuSd,
				COLS.jumlahSpj,
				COLS.sisaPagu
			];

			colLetters.forEach((col) => {
				ws.getCell(rowIndex, col.number).value = {
					formula: getSpjGroupFormula({
						items: flatData,
						currentIndex: isLastRow ? -1 : index,
						startDataRow: startSpjRow,
						colLetter: col.letter,
						formulaType: settings?.excelFormulaType
					})
				};
			});
		}

		const isFirstRow = index === 0;

		const isBold = item.group <= 5 || item.isGroup;

		applyRowBorder({ row: r, bold: isBold, isFirstRow, isLastRow, wrap: [COLS.uraian.number] });

		// Formatting
		[
			COLS.anggaran.number,
			COLS.lsGajiSblm.number,
			COLS.lsGajiIni.number,
			COLS.lsGajiSd.number,
			COLS.lsBarangSblm.number,
			COLS.lsBarangIni.number,
			COLS.lsBarangSd.number,
			COLS.upGuTuSblm.number,
			COLS.upGuTuIni.number,
			COLS.upGuTuSd.number,
			COLS.jumlahSpj.number,
			COLS.sisaPagu.number
		].forEach((c) => {
			const cell = ws.getCell(rowIndex, c);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});
		if (!item.isAkun && !isLastRow) {
			ws.mergeCellsWithoutStyle(rowIndex, COLS.kode1.number, rowIndex, COLS.kode6.number);
		}
		if (isLastRow) {
			ws.mergeCellsWithoutStyle(rowIndex, COLS.kode1.number, rowIndex, COLS.uraian.number);
		}
	});

	return startSpjRow + flatData.length;
};

export const renderBottomSummary = ({
	ws,
	data,
	bulanIdx,
	showNumber
}: {
	ws: Worksheet;
	data: LaporanSpjItem[];
	bulanIdx: number;
	showNumber?: boolean;
}) => {
	let rIdx = 0;
	data.forEach((item, index) => {
		const r = ws.addRow([]);
		r.outlineLevel = 5;
		rIdx = r.number;
		const isLastRow = index === data.length - 1;
		ws.getCell(rIdx, COLS.kode1.number).value = showNumber
			? `${index + 1}. ${item.uraian}`
			: item.uraian;

		fillSpjMoths({ ws, rIdx, item, bulanIdx });

		[
			COLS.anggaran.number,
			COLS.lsGajiSblm.number,
			COLS.lsGajiIni.number,
			COLS.lsGajiSd.number,
			COLS.lsBarangSblm.number,
			COLS.lsBarangIni.number,
			COLS.lsBarangSd.number,
			COLS.upGuTuSblm.number,
			COLS.upGuTuIni.number,
			COLS.upGuTuSd.number,
			COLS.jumlahSpj.number,
			COLS.sisaPagu.number
		].forEach((c) => {
			const cell = ws.getCell(r.number, c);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});
		applyRowBorder({ row: r, isFirstRow: false, isLastRow: isLastRow, wrap: [COLS.kode1.number] });
		ws.mergeCellsWithoutStyle(rIdx, COLS.kode1.number, rIdx, COLS.anggaran.number);
	});
	return rIdx;
};

export const subTitle = (ws: Worksheet, title: string) => {
	const r = ws.addRow([title]);
	ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.sisaPagu.number);
	applyRowBorder({ row: r, bold: true, isFirstRow: true, isLastRow: true, wrap: true });
	return r.number;
};

export const addRowSumAmount = ({
	ws,
	rows,
	label,
	isSubTotal
}: {
	ws: Worksheet;
	rows: [number, number][];
	label: string;
	isSubTotal?: boolean;
}) => {
	const rowPot = ws.addRow([label]);
	[
		COLS.lsGajiSblm,
		COLS.lsGajiIni,
		COLS.lsGajiSd,
		COLS.lsBarangSblm,
		COLS.lsBarangIni,
		COLS.lsBarangSd,
		COLS.upGuTuSblm,
		COLS.upGuTuIni,
		COLS.upGuTuSd,
		COLS.jumlahSpj,
		COLS.sisaPagu
	]?.forEach((c) => {
		const cell = ws.getCell(rowPot.number, c.number);
		let cellValue = rows.map((row) => `${c.letter}${row[0]}:${c.letter}${row[1]}`).join(',');
		if (!isSubTotal) {
			cell.value = { formula: `=SUM(${cellValue})` };
		} else {
			if (rows.length > 1) {
				cellValue = `${c.letter}${rows[0][0]}:${c.letter}${rows[rows.length - 1][1]}`;
			}
			cell.value = { formula: `=SUBTOTAL(9,${cellValue})` };
		}

		setHorizontal(cell, 'right');
		cell.numFmt = CURRENCY_FORMAT;
	});
	applyRowBorder({
		row: rowPot,
		isFirstRow: false,
		bold: true,
		isLastRow: true,
		wrap: [COLS.kode1.number]
	});
	ws.mergeCellsWithoutStyle(rowPot.number, COLS.kode1.number, rowPot.number, COLS.anggaran.number);
	return rowPot.number;
};

export const renderTitles = ({
	ws,
	namaSkpd,
	bulanIdx,
	tahun
}: {
	ws: Worksheet;
	namaSkpd: string;
	bulanIdx: number;
	tahun: number;
}) => {
	ws.columns = Object.values(COLS);
	const namaBulan = BULAN_NAMES[bulanIdx];
	const headerTitle = [
		['PEMERINTAH KABUPATEN LEMBATA'],
		[`SKPD : ${namaSkpd}`],
		[`Tahun Anggaran : ${tahun}`],
		['LAPORAN PERTANGGUNGJAWABAN SKPD'],
		['(SPJ ADMINISTRATIF)'],
		[`Bulan : ${namaBulan}`]
	];
	const rows = ws.addRows(headerTitle);
	rows.forEach((r) => {
		ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.sisaPagu.number);
		const cell = ws.getCell(r.number, 1);
		cell.font = { ...cell.font, bold: true, size: 12 };
		cell.alignment = { ...cell.alignment, vertical: 'middle', horizontal: 'center' };
	});
	return ws.addRow([]).number;
};
