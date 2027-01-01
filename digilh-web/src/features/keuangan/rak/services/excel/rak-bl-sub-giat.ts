import type { Fill, Workbook, Worksheet } from 'exceljs';

import {
	renderTtdKepala,
	setPageSetup
} from '@/features/perencanaan/rka-laporan/services/excel/helpers';
import type { ReportSettings } from '@/features/perencanaan/rka-laporan/types';
import { applyRowBorder, setHorizontal, setVertical } from '@/shared/utils/excel';
import type { LaporanRakGroup } from '../../schema';
import {
	COLS,
	CURRENCY_COLS,
	CURRENCY_FORMAT,
	FONT,
	getRakGroupFormula,
	MONTH_COLS,
	sanitizeSheetName
} from './helpers';

const INPUT_FILL: Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };

type GenerateSheetRakParams = {
	workbook: Workbook;
	group: LaporanRakGroup;
	index: number;
	tahun: number;
	settings?: ReportSettings;
	emptyMonths?: boolean;
	protectPassword?: string;
};

export const generateSheetRakBlSubGiat = async ({
	workbook,
	group,
	index,
	tahun: _tahun,
	settings,
	emptyMonths = false,
	protectPassword
}: GenerateSheetRakParams): Promise<Worksheet> => {
	const numStr = String(index + 1).padStart(2, '0');
	const subGiatCode = group.subKegiatan || 'SubGiat';
	const rawSheetName = `${numStr}_${subGiatCode}`;
	const safeSheetName = sanitizeSheetName(rawSheetName);

	const ws = workbook.addWorksheet(safeSheetName);
	ws.columns = Object.values(COLS);

	const formulaType = settings?.excelFormulaType || 'subtotal';

	// 1. Header (Rows 1 to 3)
	const r1 = ws.addRow([]);
	r1.getCell(COLS.kode1.number).value = { formula: '=UPPER(NAMA_DOKUMEN)' };
	r1.getCell(COLS.bln07.number).value = {
		formula: '=UPPER("FORMULIR " & CHAR(10) & SINGKATAN_DOKUMEN & " BELANJA")'
	};

	const r2 = ws.addRow([]);
	r2.getCell(COLS.kode1.number).value = { formula: '=UPPER("SATUAN KERJA PERANGKAT DAERAH")' };

	const r3 = ws.addRow([]);
	r3.getCell(COLS.kode1.number).value = {
		formula: '=UPPER("Pemerintahan " & DAERAH & " Tahun Anggaran " & TAHUN)'
	};

	// Merges for header
	ws.mergeCellsWithoutStyle(1, COLS.kode1.number, 1, COLS.bln06.number);
	ws.mergeCellsWithoutStyle(2, COLS.kode1.number, 2, COLS.bln06.number);
	ws.mergeCellsWithoutStyle(3, COLS.kode1.number, 3, COLS.bln06.number);
	ws.mergeCellsWithoutStyle(1, COLS.bln07.number, 3, COLS.bln12.number);

	// Styling for header
	[r1, r2, r3].forEach((row) => {
		row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
			if (colNumber <= COLS.bln12.number) {
				cell.border = {
					top: { style: 'thin' },
					left: { style: 'thin' },
					bottom: { style: 'thin' },
					right: { style: 'thin' }
				};
				cell.font = { ...FONT, bold: true };
				setHorizontal(cell, 'center');
				setVertical(cell, 'middle');
				cell.alignment = { ...cell.alignment, wrapText: true };
			}
		});
	});

	// Row 4 spacer
	const r4 = ws.addRow([]);
	r4.height = 7;

	// 2. Metadata (Rows 5 to 12)
	const metadataEntries: Array<[string, string | number]> = [
		['Urusan', group.urusan || ''],
		['Bidang Urusan', group.bidangUrusan || ''],
		['SKPD', group.skpd || ''],
		['Unit SKPD', group.subSkpd || group.skpd || ''],
		['Program', group.program || ''],
		['Kegiatan', group.kegiatan || ''],
		[
			'Sub Kegiatan',
			group.subKegiatan ||
				(group.laporan[0] ? `${group.laporan[0].kodeSubGiat} ${group.laporan[0].namaSubGiat}` : '')
		],
		[
			'Nilai Anggaran',
			group.nilaiAnggaran ?? group.laporan.find((l) => l.kodeAkun === '5')?.nilai ?? 0
		]
	];

	metadataEntries.forEach(([label, value]) => {
		const row = ws.addRow([]);
		row.getCell(COLS.kode1.number).value = label;

		row.getCell(COLS.kode2.number).value = ':';
		const cellValue = row.getCell(COLS.uraian.number);
		cellValue.value = value;
		cellValue.alignment = { ...cellValue.alignment, horizontal: 'left', wrapText: true };

		ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.bln12.number);

		row.getCell(COLS.kode1.number).font = { ...FONT, bold: true };
		row.getCell(COLS.kode2.number).font = { ...FONT, bold: true };
		setHorizontal(row.getCell(COLS.kode2.number), 'center');

		if (label === 'Nilai Anggaran') {
			row.getCell(COLS.uraian.number).numFmt = CURRENCY_FORMAT;
			row.getCell(COLS.uraian.number).font = { ...FONT, bold: true };
		} else {
			row.getCell(COLS.uraian.number).font = { ...FONT };
		}
	});

	// Row 13 spacer
	const r13 = ws.addRow([]);
	r13.height = 7;

	// 3. Table Header (Rows 14 to 16)
	const h1 = ws.addRow([]);
	h1.getCell(COLS.kode1.number).value = 'Kode Rekening';
	h1.getCell(COLS.uraian.number).value = 'Uraian';
	h1.getCell(COLS.pagu.number).value = 'Pagu';
	h1.getCell(COLS.totalRak.number).value = 'Total Rak';
	h1.getCell(COLS.bln01.number).value = 'Semester I';
	h1.getCell(COLS.bln07.number).value = 'Semester II';
	h1.getCell(COLS.sisa.number).value = 'Sisa';

	const h2 = ws.addRow([]);
	h2.getCell(COLS.bln01.number).value = 'Triwulan I';
	h2.getCell(COLS.bln04.number).value = 'Triwulan II';
	h2.getCell(COLS.bln07.number).value = 'Triwulan III';
	h2.getCell(COLS.bln10.number).value = 'Triwulan IV';

	const h3 = ws.addRow([]);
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
	MONTH_COLS.forEach((col, idx) => {
		h3.getCell(col.number).value = monthNames[idx];
	});

	// Merges for Table Header
	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h3.number, COLS.kode2.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h3.number, COLS.uraian.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.pagu.number, h3.number, COLS.pagu.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.totalRak.number, h3.number, COLS.totalRak.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.sisa.number, h3.number, COLS.sisa.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.bln01.number, h1.number, COLS.bln06.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.bln07.number, h1.number, COLS.bln12.number);

	ws.mergeCellsWithoutStyle(h2.number, COLS.bln01.number, h2.number, COLS.bln03.number);
	ws.mergeCellsWithoutStyle(h2.number, COLS.bln04.number, h2.number, COLS.bln06.number);
	ws.mergeCellsWithoutStyle(h2.number, COLS.bln07.number, h2.number, COLS.bln09.number);
	ws.mergeCellsWithoutStyle(h2.number, COLS.bln10.number, h2.number, COLS.bln12.number);

	[h1, h2, h3].forEach((row, i) => {
		applyRowBorder({
			row,
			isHeader: true,
			isFirstRow: i === 0,
			isLastRow: i === 2,
			center: true,
			maxCol: COLS.bln12.number
		});
	});

	// 4. Data Body Rows (Rows 17+)
	const firstDataRow = ws.rowCount + 1;
	const laporanItems = group.laporan;

	laporanItems.forEach((item, idx) => {
		const row = ws.addRow([]);
		const rIdx = row.number;

		row.getCell(COLS.kode1.number).value = item.kodeAkun;
		ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode2.number);
		row.getCell(COLS.uraian.number).value = item.namaAkun;

		if (item.isGroup) {
			row.getCell(COLS.pagu.number).value = {
				formula: getRakGroupFormula({
					items: laporanItems,
					currentIndex: idx,
					startDataRow: firstDataRow,
					colLetter: COLS.pagu.letter,
					formulaType
				})
			};
			row.getCell(COLS.totalRak.number).value = {
				formula: getRakGroupFormula({
					items: laporanItems,
					currentIndex: idx,
					startDataRow: firstDataRow,
					colLetter: COLS.totalRak.letter,
					formulaType
				})
			};

			MONTH_COLS.forEach((col) => {
				row.getCell(col.number).value = {
					formula: getRakGroupFormula({
						items: laporanItems,
						currentIndex: idx,
						startDataRow: firstDataRow,
						colLetter: col.letter,
						formulaType
					})
				};
			});

			row.getCell(COLS.sisa.number).value = {
				formula: getRakGroupFormula({
					items: laporanItems,
					currentIndex: idx,
					startDataRow: firstDataRow,
					colLetter: COLS.sisa.letter,
					formulaType
				})
			};
		} else {
			row.getCell(COLS.pagu.number).value = item.nilai || item.nilaiRak || 0;
			row.getCell(COLS.totalRak.number).value = {
				formula: `=SUM(${COLS.bln01.letter}${rIdx}:${COLS.bln12.letter}${rIdx})`
			};

			MONTH_COLS.forEach((col, m) => {
				const cell = row.getCell(col.number);
				if (emptyMonths) {
					cell.value = null;
					cell.fill = INPUT_FILL;
					cell.protection = { locked: false };
				} else {
					cell.value = item.rak?.[m] || 0;
				}
				cell.name = `S${index + 1}_${item.kodeAkun}_${m + 1}`;
			});

			row.getCell(COLS.sisa.number).value = {
				formula: `=${COLS.pagu.letter}${rIdx}-${COLS.totalRak.letter}${rIdx}`
			};
		}

		applyRowBorder({
			row,
			bold: item.isGroup,
			isFirstRow: idx === 0,
			isLastRow: idx === laporanItems.length - 1,
			wrap: [COLS.uraian.number],
			maxCol: COLS.bln12.number
		});

		// Currency formatting
		CURRENCY_COLS.forEach((col) => {
			const cell = row.getCell(col.number);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});
	});

	const lastDataRow = ws.rowCount;

	// 5. Footer Rows (Alokasi Kas per Bulan, Triwulan, Semester)
	// 5.1 Per Bulan
	const fBulan = ws.addRow([]);
	fBulan.getCell(COLS.kode1.number).value = 'JUMLAH ALOKASI KAS PER BULAN';
	ws.mergeCellsWithoutStyle(fBulan.number, COLS.kode1.number, fBulan.number, COLS.uraian.number);

	const hasDataRows = lastDataRow >= firstDataRow;
	fBulan.getCell(COLS.pagu.number).value = hasDataRows
		? { formula: `=SUBTOTAL(9,${COLS.pagu.letter}${firstDataRow}:${COLS.pagu.letter}${lastDataRow})` }
		: 0;
	fBulan.getCell(COLS.totalRak.number).value = hasDataRows
		? {
				formula: `=SUBTOTAL(9,${COLS.totalRak.letter}${firstDataRow}:${COLS.totalRak.letter}${lastDataRow})`
			}
		: 0;
	MONTH_COLS.forEach((col) => {
		fBulan.getCell(col.number).value = hasDataRows
			? { formula: `=SUBTOTAL(9,${col.letter}${firstDataRow}:${col.letter}${lastDataRow})` }
			: 0;
	});
	fBulan.getCell(COLS.sisa.number).value = hasDataRows
		? { formula: `=SUBTOTAL(9,${COLS.sisa.letter}${firstDataRow}:${COLS.sisa.letter}${lastDataRow})` }
		: 0;

	applyRowBorder({
		row: fBulan,
		bold: true,
		isFirstRow: true,
		isLastRow: false,
		wrap: [COLS.kode1.number],
		maxCol: COLS.bln12.number
	});

	// 5.2 Per Triwulan
	const fTriwulan = ws.addRow([]);
	fTriwulan.getCell(COLS.kode1.number).value = 'JUMLAH ALOKASI KAS BELANJA PER TRIWULAN';
	ws.mergeCellsWithoutStyle(
		fTriwulan.number,
		COLS.kode1.number,
		fTriwulan.number,
		COLS.uraian.number
	);

	fTriwulan.getCell(COLS.pagu.number).value = { formula: `=${COLS.pagu.letter}${fBulan.number}` };
	fTriwulan.getCell(COLS.totalRak.number).value = {
		formula: `=SUM(${COLS.bln01.letter}${fTriwulan.number}:${COLS.bln12.letter}${fTriwulan.number})`
	};

	fTriwulan.getCell(COLS.bln01.number).value = {
		formula: `=SUM(${COLS.bln01.letter}${fBulan.number}:${COLS.bln03.letter}${fBulan.number})`
	};
	fTriwulan.getCell(COLS.bln04.number).value = {
		formula: `=SUM(${COLS.bln04.letter}${fBulan.number}:${COLS.bln06.letter}${fBulan.number})`
	};
	fTriwulan.getCell(COLS.bln07.number).value = {
		formula: `=SUM(${COLS.bln07.letter}${fBulan.number}:${COLS.bln09.letter}${fBulan.number})`
	};
	fTriwulan.getCell(COLS.bln10.number).value = {
		formula: `=SUM(${COLS.bln10.letter}${fBulan.number}:${COLS.bln12.letter}${fBulan.number})`
	};

	ws.mergeCellsWithoutStyle(
		fTriwulan.number,
		COLS.bln01.number,
		fTriwulan.number,
		COLS.bln03.number
	);
	ws.mergeCellsWithoutStyle(
		fTriwulan.number,
		COLS.bln04.number,
		fTriwulan.number,
		COLS.bln06.number
	);
	ws.mergeCellsWithoutStyle(
		fTriwulan.number,
		COLS.bln07.number,
		fTriwulan.number,
		COLS.bln09.number
	);
	ws.mergeCellsWithoutStyle(
		fTriwulan.number,
		COLS.bln10.number,
		fTriwulan.number,
		COLS.bln12.number
	);

	applyRowBorder({
		row: fTriwulan,
		bold: true,
		isFirstRow: true,
		isLastRow: true,
		wrap: [COLS.kode1.number],
		maxCol: COLS.bln12.number
	});

	// 5.3 Per Semester
	const fSemester = ws.addRow([]);
	fSemester.getCell(COLS.kode1.number).value = 'JUMLAH ALOKASI KAS BELANJA PER SEMESTER';
	ws.mergeCellsWithoutStyle(
		fSemester.number,
		COLS.kode1.number,
		fSemester.number,
		COLS.uraian.number
	);

	fSemester.getCell(COLS.pagu.number).value = { formula: `=${COLS.pagu.letter}${fBulan.number}` };
	fSemester.getCell(COLS.totalRak.number).value = {
		formula: `=SUM(${COLS.bln01.letter}${fSemester.number}:${COLS.bln12.letter}${fSemester.number})`
	};

	fSemester.getCell(COLS.bln01.number).value = {
		formula: `=SUM(${COLS.bln01.letter}${fBulan.number}:${COLS.bln06.letter}${fBulan.number})`
	};
	fSemester.getCell(COLS.bln07.number).value = {
		formula: `=SUM(${COLS.bln07.letter}${fBulan.number}:${COLS.bln12.letter}${fBulan.number})`
	};

	ws.mergeCellsWithoutStyle(
		fSemester.number,
		COLS.bln01.number,
		fSemester.number,
		COLS.bln06.number
	);
	ws.mergeCellsWithoutStyle(
		fSemester.number,
		COLS.bln07.number,
		fSemester.number,
		COLS.bln12.number
	);

	applyRowBorder({
		row: fSemester,
		bold: true,
		isFirstRow: true,
		isLastRow: true,
		wrap: [COLS.kode1.number],
		maxCol: COLS.bln12.number
	});

	// Format currency on footer rows
	[fBulan, fTriwulan, fSemester].forEach((row) => {
		CURRENCY_COLS.forEach((col) => {
			const cell = row.getCell(col.number);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});
	});

	// 6. Signature (TTD)
	ws.addRow([]);
	renderTtdKepala(ws, { start: COLS.bln07.number, last: COLS.bln12.number });

	// 7. Page Setup
	setPageSetup({
		worksheet: ws,
		headerStartRow: h1.number,
		headerEndRow: h3.number,
		orientation: 'landscape',
		lastColumn: COLS.bln12.number
	});

	if (protectPassword) {
		await ws.protect(protectPassword, {
			selectLockedCells: true,
			selectUnlockedCells: true,
			formatCells: true,
			formatColumns: false,
			formatRows: false,
			insertColumns: false,
			insertRows: false,
			deleteColumns: false,
			deleteRows: false,
			sort: false,
			autoFilter: false
		});
	}

	return ws;
};
