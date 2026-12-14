import type { Column, Fill, Workbook, Worksheet } from 'exceljs';

import { setPageSetup } from '@/features/perencanaan/rka-laporan/services/excel/helpers';
import type { ReportSettings } from '@/features/perencanaan/rka-laporan/types';
import { applyRowBorder, setHorizontal, setVertical } from '@/shared/utils/excel';
import type { LaporanRakGroup } from '../../schema';
import { CURRENCY_FORMAT, FONT } from './helpers';
import { buildRakRekapTree, type RakRekapNode } from './rekap-tree-builder';

export const REKAP_COLS = {
	kode: {
		key: 'kode',
		width: 19.77,
		letter: 'A',
		number: 1,
		style: { font: FONT, alignment: { horizontal: 'left', shrinkToFit: true } }
	},
	uraian: { key: 'uraian', width: 30.77, letter: 'B', number: 2, style: { font: FONT } },
	anggaran: { key: 'anggaran', width: 12.77, letter: 'C', number: 3, style: { font: FONT } },
	totalRak: { key: 'totalRak', width: 12.77, letter: 'D', number: 4, style: { font: FONT } },
	bln01: { key: 'bln01', width: 10.77, letter: 'E', number: 5, style: { font: FONT } },
	bln02: { key: 'bln02', width: 10.77, letter: 'F', number: 6, style: { font: FONT } },
	bln03: { key: 'bln03', width: 10.77, letter: 'G', number: 7, style: { font: FONT } },
	bln04: { key: 'bln04', width: 10.77, letter: 'H', number: 8, style: { font: FONT } },
	bln05: { key: 'bln05', width: 10.77, letter: 'I', number: 9, style: { font: FONT } },
	bln06: { key: 'bln06', width: 10.77, letter: 'J', number: 10, style: { font: FONT } },
	bln07: { key: 'bln07', width: 10.77, letter: 'K', number: 11, style: { font: FONT } },
	bln08: { key: 'bln08', width: 10.77, letter: 'L', number: 12, style: { font: FONT } },
	bln09: { key: 'bln09', width: 10.77, letter: 'M', number: 13, style: { font: FONT } },
	bln10: { key: 'bln10', width: 10.77, letter: 'N', number: 14, style: { font: FONT } },
	bln11: { key: 'bln11', width: 10.77, letter: 'O', number: 15, style: { font: FONT } },
	bln12: { key: 'bln12', width: 10.77, letter: 'P', number: 16, style: { font: FONT } }
} as const satisfies Record<string, Partial<Column> & { letter: string; number: number }>;

export const REKAP_MONTH_COLS = [
	REKAP_COLS.bln01,
	REKAP_COLS.bln02,
	REKAP_COLS.bln03,
	REKAP_COLS.bln04,
	REKAP_COLS.bln05,
	REKAP_COLS.bln06,
	REKAP_COLS.bln07,
	REKAP_COLS.bln08,
	REKAP_COLS.bln09,
	REKAP_COLS.bln10,
	REKAP_COLS.bln11,
	REKAP_COLS.bln12
] as const;

export const REKAP_CURRENCY_COLS = [
	REKAP_COLS.anggaran,
	REKAP_COLS.totalRak,
	...REKAP_MONTH_COLS
] as const;

const FILL_HEADER: Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };

const getLevelFill = (level: number): Fill | undefined => {
	switch (level) {
		case 0: // Urusan
			return { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD6E4F0' } };
		case 1: // Bidang Urusan
			return { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8D7BE' } };
		case 2: // SKPD
		case 3: // Sub SKPD
		case 5: // Kegiatan
		case 6: // Sub Kegiatan
		case 7: // Akun 5.1
			return { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFCE4D6' } };
		case 4: // Program
			return { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };
		case 8: // Akun 5.1.xx
			return { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC5E0B4' } };
		case 9: // Akun 5.1.xx.xx
			return { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE4DFEC' } };
		default:
			return undefined;
	}
};

export const getRekapGroupFormula = ({
	items,
	currentIndex,
	startDataRow,
	colLetter,
	formulaType = 'subtotal'
}: {
	items: RakRekapNode[];
	currentIndex: number;
	startDataRow: number;
	colLetter: string;
	formulaType?: 'sum' | 'subtotal';
}): string => {
	const currentItem = items[currentIndex];
	const currentLevel = currentItem.level;
	const nextRow = startDataRow + currentIndex + 1;
	const maxIndex = items.length - 1;
	let lastIndex = -1;

	for (let i = currentIndex + 1; i <= maxIndex; i++) {
		if (items[i].level <= currentLevel) {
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
		const childLvl = items[i].level;
		directChildRows.push(startDataRow + i);
		i++;
		while (i <= subtreeEnd && items[i].level > childLvl) {
			i++;
		}
	}

	if (directChildRows.length === 0) return '0';
	return `SUM(${directChildRows.map((r) => `${colLetter}${r}`).join(',')})`;
};

export const generateSheetRakRekapBelanja = (
	workbook: Workbook,
	groups: LaporanRakGroup[],
	tahun: number,
	settings?: ReportSettings
): Worksheet => {
	const ws = workbook.addWorksheet('Rekapitulasi Belanja');
	ws.columns = Object.values(REKAP_COLS);

	const formulaType = settings?.excelFormulaType || 'subtotal';
	const namaSkpd = groups[0]?.skpd || 'DINAS LINGKUNGAN HIDUP';
	const flatTree = buildRakRekapTree(groups);

	// 1. Header (Row 1 merged A1:P1)
	const r1 = ws.addRow([]);
	r1.height = 95;
	const cellA1 = r1.getCell(REKAP_COLS.kode.number);
	cellA1.value = `RENCANA ANGGARAN KAS\nSATUAN KERJA PERANGKAT DAERAH\n\nPERGESERAN APBD\nTAHUN ${tahun}\n${namaSkpd.toUpperCase()}`;
	cellA1.font = { ...FONT, size: 12, bold: true };
	setHorizontal(cellA1, 'center');
	setVertical(cellA1, 'middle');
	cellA1.alignment = { ...cellA1.alignment, wrapText: true };

	ws.mergeCellsWithoutStyle(1, REKAP_COLS.kode.number, 1, REKAP_COLS.bln12.number);

	// Row 2 spacer
	const r2 = ws.addRow([]);
	r2.height = 10;

	// 2. Table Header (Row 3)
	const h = ws.addRow([]);
	h.height = 28;
	h.getCell(REKAP_COLS.kode.number).value = 'Kode Rekening';
	h.getCell(REKAP_COLS.uraian.number).value = 'Uraian';
	h.getCell(REKAP_COLS.anggaran.number).value = 'Anggaran Tahun Ini';
	h.getCell(REKAP_COLS.totalRak.number).value = 'Total RAK';

	const monthNames = [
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
	REKAP_MONTH_COLS.forEach((col, idx) => {
		h.getCell(col.number).value = monthNames[idx];
	});

	h.eachCell({ includeEmpty: true }, (cell, colNumber) => {
		if (colNumber <= REKAP_COLS.bln12.number) {
			cell.fill = FILL_HEADER;
			cell.font = { ...FONT, bold: true };
			cell.border = {
				top: { style: 'thin' },
				left: { style: 'thin' },
				bottom: { style: 'thin' },
				right: { style: 'thin' }
			};
			setHorizontal(cell, 'center');
			setVertical(cell, 'middle');
			cell.alignment = { ...cell.alignment, wrapText: true };
		}
	});

	// 3. Body Rows (Row 4+)
	const startDataRow = ws.rowCount + 1;

	flatTree.forEach((item, idx) => {
		const row = ws.addRow([]);
		const rIdx = row.number;
		const isGroup = item.isGroup;

		// Column A: Kode
		const cellKode = row.getCell(REKAP_COLS.kode.number);
		if (item.level === 6 && item.sheetLink) {
			cellKode.value = {
				text: item.kode,
				hyperlink: `#'${item.sheetLink}'!A1`,
				tooltip: 'Klik untuk menuju Sheet Sub Kegiatan'
			};
		} else {
			cellKode.value = item.kode;
		}

		// Column B: Uraian
		const cellUraian = row.getCell(REKAP_COLS.uraian.number);
		cellUraian.value = item.uraian;

		// Columns C..P
		if (isGroup) {
			row.getCell(REKAP_COLS.anggaran.number).value = {
				formula: getRekapGroupFormula({
					items: flatTree,
					currentIndex: idx,
					startDataRow,
					colLetter: REKAP_COLS.anggaran.letter,
					formulaType
				})
			};

			row.getCell(REKAP_COLS.totalRak.number).value = {
				formula: getRekapGroupFormula({
					items: flatTree,
					currentIndex: idx,
					startDataRow,
					colLetter: REKAP_COLS.totalRak.letter,
					formulaType
				})
			};

			REKAP_MONTH_COLS.forEach((col) => {
				row.getCell(col.number).value = {
					formula: getRekapGroupFormula({
						items: flatTree,
						currentIndex: idx,
						startDataRow,
						colLetter: col.letter,
						formulaType
					})
				};
			});
		} else {
			row.getCell(REKAP_COLS.anggaran.number).value = item.anggaran;
			row.getCell(REKAP_COLS.totalRak.number).value = {
				formula: `=SUM(${REKAP_COLS.bln01.letter}${rIdx}:${REKAP_COLS.bln12.letter}${rIdx})`
			};

			REKAP_MONTH_COLS.forEach((col, mIdx) => {
				row.getCell(col.number).value = {
					formula: `=IFERROR(S${item.subGiatIndex}_${item.kode}_${mIdx + 1},0)`
				};
			});
		}

		// Apply borders & font
		applyRowBorder({
			row,
			bold: isGroup,
			isFirstRow: idx === 0,
			isLastRow: idx === flatTree.length - 1,
			wrap: [REKAP_COLS.uraian.number],
			maxCol: REKAP_COLS.bln12.number
		});

		// Apply fill color for groups
		const fill = getLevelFill(item.level);
		if (fill) {
			for (let c = 1; c <= REKAP_COLS.bln12.number; c++) {
				row.getCell(c).fill = fill;
			}
		}

		// Number formats
		REKAP_CURRENCY_COLS.forEach((col) => {
			const cell = row.getCell(col.number);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});
	});

	const lastDataRow = ws.rowCount;

	// 4. Footer Row: JUMLAH
	const fRow = ws.addRow([]);
	fRow.height = 24;
	fRow.getCell(REKAP_COLS.kode.number).value = 'JUMLAH';
	ws.mergeCellsWithoutStyle(
		fRow.number,
		REKAP_COLS.kode.number,
		fRow.number,
		REKAP_COLS.uraian.number
	);
	if (formulaType === 'subtotal') {
		fRow.getCell(REKAP_COLS.anggaran.number).value = {
			formula: `=SUBTOTAL(9,${REKAP_COLS.anggaran.letter}${startDataRow}:${REKAP_COLS.anggaran.letter}${lastDataRow})`
		};
		fRow.getCell(REKAP_COLS.totalRak.number).value = {
			formula: `=SUBTOTAL(9,${REKAP_COLS.totalRak.letter}${startDataRow}:${REKAP_COLS.totalRak.letter}${lastDataRow})`
		};
		REKAP_MONTH_COLS.forEach((col) => {
			fRow.getCell(col.number).value = {
				formula: `=SUBTOTAL(9,${col.letter}${startDataRow}:${col.letter}${lastDataRow})`
			};
		});
	} else {
		// For SUM: sum direct Urusan rows (level 0)
		const urusanRows: number[] = [];
		flatTree.forEach((it, idx) => {
			if (it.level === 0) urusanRows.push(startDataRow + idx);
		});
		const sumRange = (colLetter: string) =>
			urusanRows.length > 0 ? `SUM(${urusanRows.map((r) => `${colLetter}${r}`).join(',')})` : '0';

		fRow.getCell(REKAP_COLS.anggaran.number).value = {
			formula: sumRange(REKAP_COLS.anggaran.letter)
		};
		fRow.getCell(REKAP_COLS.totalRak.number).value = {
			formula: sumRange(REKAP_COLS.totalRak.letter)
		};
		REKAP_MONTH_COLS.forEach((col) => {
			fRow.getCell(col.number).value = { formula: sumRange(col.letter) };
		});
	}

	REKAP_CURRENCY_COLS.forEach((col) => {
		const cell = fRow.getCell(col.number);
		cell.numFmt = CURRENCY_FORMAT;
		setHorizontal(cell, 'right');
	});
	applyRowBorder({
		row: fRow,
		isHeader: true,
		wrap: [REKAP_COLS.uraian.number],
		maxCol: REKAP_COLS.bln12.number
	});
	ws.eachRow((row) => {
		if (row.number >= startDataRow) {
			const ref = row.getCell(REKAP_COLS.totalRak.number).address;
			const compareCell = row.getCell(REKAP_COLS.anggaran.number).address;
			ws.addConditionalFormatting({
				ref, // Area "Applies to: =$D$4"
				rules: [
					{
						type: 'cellIs', // Karena aturannya berdasarkan "Cell Value"
						operator: 'notEqual' as 'equal', // Karena error type Operator "<>" (Tidak sama dengan)
						formulae: [compareCell], // Nilai atau sel pembanding
						priority: 1,
						style: {
							fill: {
								type: 'pattern',
								pattern: 'solid',
								bgColor: { argb: 'FFFDFD96' } // Format latar belakang kuning
							}
						}
					}
				]
			});
		}
	});

	// 5. Page setup

	setPageSetup({
		worksheet: ws,
		headerStartRow: startDataRow - 1,
		orientation: 'landscape',
		lastColumn: REKAP_COLS.bln12.number
	});

	return ws;
};
