import type { Workbook, Worksheet } from 'exceljs';

import { FONT } from '@/features/perencanaan/rka-laporan/services/excel/helpers';
import { applyRowBorder, setHorizontal } from '@/shared/utils/excel';
import type { LaporanSpjGroup, LaporanSpjItem } from '../../types';
import type { SpjExcelSettings, SpjFlatRow } from '../../types/excel';
import {
	BULAN_NAMES,
	getPreviousMonthRef,
	getSpjGroupFormula,
	setPageSetup,
	splitKodeRekening
} from './helpers';

const COLS = {
	kode1: {
		key: 'kd_1',
		width: 2.57,
		letter: 'A',
		number: 1,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode2: {
		key: 'kd_2',
		width: 3.57,
		letter: 'B',
		number: 2,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode3: {
		key: 'kd_3',
		width: 3.57,
		letter: 'C',
		number: 3,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode4: {
		key: 'kd_4',
		width: 3.57,
		letter: 'D',
		number: 4,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode5: {
		key: 'kd_5',
		width: 3.57,
		letter: 'E',
		number: 5,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode6: {
		key: 'kd_6',
		width: 5.57,
		letter: 'F',
		number: 6,
		style: { font: FONT },
		outlineLevel: 1
	},
	uraian: { key: 'uraian', width: 40.71, letter: 'G', number: 7, style: { font: FONT } },
	anggaran: { key: 'anggaran', width: 11.71, letter: 'H', number: 8, style: { font: FONT } },
	lsGajiSblm: {
		key: 'lsGajiSblm',
		width: 11.71,
		letter: 'I',
		number: 9,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsGajiIni: {
		key: 'lsGajiIni',
		width: 11.71,
		letter: 'J',
		number: 10,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsGajiSd: {
		key: 'lsGajiSd',
		width: 11.71,
		letter: 'K',
		number: 11,
		style: { font: FONT },
		outlineLevel: 1
	},
	lsBarangSblm: {
		key: 'lsBarangSblm',
		width: 11.71,
		letter: 'L',
		number: 12,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsBarangIni: {
		key: 'lsBarangIni',
		width: 11.71,
		letter: 'M',
		number: 13,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsBarangSd: {
		key: 'lsBarangSd',
		width: 11.71,
		letter: 'N',
		number: 14,
		style: { font: FONT },
		outlineLevel: 1
	},
	upGuTuSblm: {
		key: 'upGuTuSblm',
		width: 11.71,
		letter: 'O',
		number: 15,
		style: { font: FONT },
		outlineLevel: 2
	},
	upGuTuIni: {
		key: 'upGuTuIni',
		width: 11.71,
		letter: 'P',
		number: 16,
		style: { font: FONT },
		outlineLevel: 2
	},
	upGuTuSd: {
		key: 'upGuTuSd',
		width: 11.71,
		letter: 'Q',
		number: 17,
		style: { font: FONT },
		outlineLevel: 1
	},
	jumlahSpj: { key: 'jumlahSpj', width: 11.71, letter: 'R', number: 18, style: { font: FONT } },
	sisaPagu: { key: 'sisaPagu', width: 11.71, letter: 'S', number: 19, style: { font: FONT } }
};

const CURRENCY_FORMAT = '#,##0;[Red](#,##0);"-"';

const renderHeaderTable = (ws: Worksheet) => {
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

const convertToFlatRows = (spjData: LaporanSpjItem[], totalText?: string): SpjFlatRow[] => {
	const result: SpjFlatRow[] = [];
	let minLevel = 0;
	const flatten = (items: LaporanSpjItem[], parentLevel: number = 0) => {
		for (const item of items) {
			const segments = splitKodeRekening(item.kode);
			const parts = segments.filter((d) => !!d);
			const isBku1 = item.kodeUrut.startsWith('bku.001');
			const isBku2 = item.kodeUrut.startsWith('bku.002');
			const isAkun = item.kode.startsWith('5') && parts.length <= 6;
			const isGroupBku1 = isBku1 && parts.length < 3;
			const isGroupBku2 = isBku2 && (parts.length <= 5 || !isAkun);
			const isLeaf = isBku1 ? !isGroupBku1 : isBku2 ? !isGroupBku2 : true;
			const level = item.level || parentLevel + 1;
			minLevel = Math.min(minLevel, level);
			result.push({
				id: item.kodeUrut,
				group: level,
				level: level,
				kode: item.kode,
				kodeSegments: isAkun ? segments : [item.kode],
				uraian: item.uraian,
				pagu: item.pagu || 0,
				lsGaji: item.lsGaji || [],
				lsLain: item.lsLain || [],
				upGuTu: item.upGuTu || [],
				isLeaf,
				isGroup: isBku1 ? isGroupBku1 : isBku2 ? isGroupBku2 : !isLeaf,
				isAkun
			});
		}
	};

	flatten(spjData);
	if (totalText) {
		result.push({
			group: minLevel - 1,
			level: minLevel - 1,
			kode: '',
			kodeSegments: [],
			uraian: totalText,
			pagu: 0,
			lsGaji: [],
			lsLain: [],
			upGuTu: [],
			isLeaf: false,
			isGroup: true,
			isAkun: false,
			id: ''
		});
	}
	return result;
};

const fillSpjMoths = ({
	ws,
	rIdx,
	item,
	bulanIdx,
	calculateSisa = false
}: {
	ws: Worksheet;
	rIdx: number;
	item: SpjFlatRow | LaporanSpjItem;
	bulanIdx: number;
	calculateSisa?: boolean;
}) => {
	ws.getCell(rIdx, COLS.lsGajiIni.number).value = item.lsGaji[bulanIdx] || 0;
	ws.getCell(rIdx, COLS.lsBarangIni.number).value = item.lsLain[bulanIdx] || 0;
	ws.getCell(rIdx, COLS.upGuTuIni.number).value = item.upGuTu[bulanIdx] || 0;

	if (bulanIdx === 0) {
		ws.getCell(rIdx, COLS.lsGajiSblm.number).value = 0;
		ws.getCell(rIdx, COLS.lsBarangSblm.number).value = 0;
		ws.getCell(rIdx, COLS.upGuTuSblm.number).value = 0;
	} else {
		ws.getCell(rIdx, COLS.lsGajiSblm.number).value = {
			formula: getPreviousMonthRef(bulanIdx, COLS.lsGajiSd.letter, rIdx)
		};
		ws.getCell(rIdx, COLS.lsBarangSblm.number).value = {
			formula: getPreviousMonthRef(bulanIdx, COLS.lsBarangSd.letter, rIdx)
		};
		ws.getCell(rIdx, COLS.upGuTuSblm.number).value = {
			formula: getPreviousMonthRef(bulanIdx, COLS.upGuTuSd.letter, rIdx)
		};
	}

	// Kalkulasi Horizontal
	ws.getCell(rIdx, COLS.lsGajiSd.number).value = {
		formula: `=${COLS.lsGajiSblm.letter}${rIdx}+${COLS.lsGajiIni.letter}${rIdx}`
	};
	ws.getCell(rIdx, COLS.lsBarangSd.number).value = {
		formula: `=${COLS.lsBarangSblm.letter}${rIdx}+${COLS.lsBarangIni.letter}${rIdx}`
	};
	ws.getCell(rIdx, COLS.upGuTuSd.number).value = {
		formula: `=${COLS.upGuTuSblm.letter}${rIdx}+${COLS.upGuTuIni.letter}${rIdx}`
	};

	// Total & Sisa
	ws.getCell(rIdx, COLS.jumlahSpj.number).value = {
		formula: `=${COLS.lsGajiSd.letter}${rIdx}+${COLS.lsBarangSd.letter}${rIdx}+${COLS.upGuTuSd.letter}${rIdx}`
	};

	ws.getCell(rIdx, COLS.sisaPagu.number).value = calculateSisa
		? { formula: `=${COLS.anggaran.letter}${rIdx}-${COLS.jumlahSpj.letter}${rIdx}` }
		: 0;
};

const outlineLevel = [0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 5, 0, 0, 0, 0];

const renderBodyTable = ({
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

const renderBottomSummary = ({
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

function subTitle(ws: Worksheet, title: string) {
	const r = ws.addRow([title]);
	ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.sisaPagu.number);
	applyRowBorder({ row: r, bold: true, isFirstRow: true, isLastRow: true, wrap: true });
	return r.number;
}

function addRowSumAmount({
	ws,
	rows,
	label,
	isSubTotal
}: {
	ws: Worksheet;
	rows: [number, number][];
	label: string;
	isSubTotal?: boolean;
}) {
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
}

const renderTitles = ({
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

export const generateSheetSpjFungsional = async (
	workbook: Workbook,
	data: LaporanSpjGroup,
	tahun: number,
	settings?: SpjExcelSettings
) => {
	// 1. Data Preparation
	// Use bku.002 as the main data source for SPJ Fungsional table (based on UI reference)
	const spjData = data.spj['bku.002'] || [];
	const summaryRows = data.spj['bku.001'] || [];
	const flatData = convertToFlatRows(spjData, 'Jumlah');
	const flatSummaryRows = convertToFlatRows(summaryRows);

	// 2. Generate 12 sheets (one for each month)
	for (let bulanIdx = 0; bulanIdx < 12; bulanIdx++) {
		const sheetName = BULAN_NAMES[bulanIdx];
		const ws = workbook.addWorksheet(sheetName);
		const isSum = settings?.excelFormulaType === 'sum';

		renderTitles({ ws, namaSkpd: data.namaSkpd, bulanIdx, tahun: tahun });

		// Header
		const { headerEnd, headerStart } = renderHeaderTable(ws);

		// Body
		renderBodyTable({
			ws,
			flatData,
			dataStartRow: headerEnd + 1,
			bulanIdx,
			settings,
			summaryRows: flatSummaryRows
		});

		// Bottom Summary
		subTitle(ws, 'Penerimaan :');
		const rTitleSp2d = subTitle(ws, '- SP2D :');
		const lastRowSp2d = renderBottomSummary({ ws, data: data.spj['bku.003'], bulanIdx });
		addRowSumAmount({
			ws,
			rows: [[rTitleSp2d + 1, lastRowSp2d]],
			label: 'JUMLAH PENERIMAAN SP2D BRUTO',
			isSubTotal: !isSum
		});
		subTitle(ws, 'Pengeluaran :');
		subTitle(ws, '- SPJ :');
		renderBottomSummary({ ws, data: data.spj['bku.006'], bulanIdx });

		const rTitlePot = subTitle(ws, '- Potongan :');
		const lastRowPot = renderBottomSummary({
			ws,
			data: data.spj['bku.007'],
			bulanIdx,
			showNumber: true
		});
		addRowSumAmount({
			ws,
			rows: [[rTitlePot + 1, lastRowPot]],
			label: 'Total Potongan',
			isSubTotal: !isSum
		});
		const rTitlePajak = subTitle(ws, '- Pajak :');
		const lastRowPajak = renderBottomSummary({
			ws,
			data: data.spj['bku.008'],
			bulanIdx,
			showNumber: true
		});
		addRowSumAmount({
			ws,
			rows: [[rTitlePajak + 1, lastRowPajak]],
			label: 'Total Pajak',
			isSubTotal: !isSum
		});
		const rTitleSpj = subTitle(ws, '- SPJ (Neto) :');
		renderBottomSummary({ ws, data: data.spj['bku.009'], bulanIdx });
		const lastRowSpj2 = renderBottomSummary({ ws, data: data.spj['bku.010'], bulanIdx });
		addRowSumAmount({
			ws,
			rows: [
				[rTitlePot + 1, lastRowPot],
				[rTitlePajak + 1, lastRowPajak],
				[rTitleSpj + 1, lastRowSpj2]
			],
			label: 'Total Pengeluaran',
			isSubTotal: !isSum
		});
		renderBottomSummary({ ws, data: data.spj['bku.011'], bulanIdx });

		setPageSetup({
			worksheet: ws,
			headerStartRow: headerStart,
			headerEndRow: headerEnd,
			lastColumn: COLS.sisaPagu.number,
			orientation: 'landscape'
		});
		ws.views = [{ state: 'normal', showGridLines: false }];
	}
};
