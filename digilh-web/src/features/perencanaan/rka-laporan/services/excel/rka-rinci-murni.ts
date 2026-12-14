import type { Column, Workbook, Worksheet } from 'exceljs';

import { formatMonth } from '@/shared/utils/date';
import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import type { LapRkaSubGiatItem, LapRkaSubGiatRinciItem } from '../../types';
import {
	addJumlahConditionalFormatting,
	buildRinciChildrenMap,
	CURRENCY_FORMAT,
	computeRinciJumlahResults,
	FONT,
	fillArray,
	getGroupFormula,
	renderFormulirHeader,
	renderPembahasanAndTapd,
	renderTtdKepala,
	setPageSetup
} from './helpers';
import { adjustMergedRowHeights } from './row-height';

const COLS = {
	kode1: { key: 'kd_1', width: 3.77, letter: 'A', number: 1, style: { font: FONT } },
	kode2: { key: 'kd_2', width: 13.77, letter: 'B', number: 2, style: { font: FONT } },
	kode3: { key: 'kd_3', width: 1.77, letter: 'C', number: 3, style: { font: FONT } },
	uraian: { key: 'uraian', width: 25.77, letter: 'D', number: 4, style: { font: FONT } },
	koefisien: { key: 'koefisien', width: 9.77, letter: 'E', number: 5, style: { font: FONT } },
	satuan: { key: 'satuan', width: 10.77, letter: 'F', number: 6, style: { font: FONT } },
	harga: { key: 'harga', width: 13.77, letter: 'G', number: 7, style: { font: FONT } },
	pajak: { key: 'pajak', width: 8.77, letter: 'H', number: 8, style: { font: FONT } },
	jumlah: { key: 'jumlah', width: 13.77, letter: 'I', number: 9, style: { font: FONT } }
};

const renderMetadata = (ws: Worksheet, subKegiatan: LapRkaSubGiatItem, idxSubGiat: number) => {
	const titleRow = ws.addRow([
		'Rincian Anggaran Belanja Menurut Program, Kegiatan dan Sub Kegiatan'
	]);
	ws.mergeCellsWithoutStyle(titleRow.number, COLS.kode1.number, titleRow.number, COLS.jumlah.number);
	applyRowBorder({ row: titleRow, isTitle: true });

	const rowsData = [
		['Urusan Pemerintahan', `${subKegiatan.kodeUrusan || ''} ${subKegiatan.namaUrusan || '-'}`],
		['Bidang Urusan', `${subKegiatan.kodeBidur || ''} ${subKegiatan.namaBidur || '-'}`],
		['Unit Organisasi', `${subKegiatan.kodeSkpd || ''} ${subKegiatan.namaSkpd || '-'}`],
		[
			'Sub Unit Organisasi',
			`${subKegiatan.kodeSubSkpd || subKegiatan.kodeSkpd || ''} ${subKegiatan.namaSubSkpd || subKegiatan.namaSkpd || '-'}`
		],
		['Program', `${subKegiatan.kodeProgram || ''} ${subKegiatan.namaProgram || '-'}`],
		['Kegiatan', `${subKegiatan.kodeGiat || ''} ${subKegiatan.namaGiat || '-'}`],
		['Sub Kegiatan', `${subKegiatan.kodeSubGiat || ''} ${subKegiatan.namaSubGiat || '-'}`],
		['SPM', '-'],
		['Jenis Layanan', '-'],
		['Sumber Pendanaan', subKegiatan.dana?.map((d) => d.nama).join(', ') || '-'],
		['Lokasi', subKegiatan.lokasi?.join(', ') || '-'],
		[
			'Waktu Pelaksanaan',
			subKegiatan.waktuAwal && subKegiatan.waktuAkhir
				? `${formatMonth(subKegiatan.waktuAwal)} s.d ${formatMonth(subKegiatan.waktuAkhir)}`
				: '-'
		],
		['Kelompok Sasaran', subKegiatan.sasaran || '-'],
		[`Alokasi ${subKegiatan.tahun - 1}`, subKegiatan.paguNLalu],
		[
			`Alokasi ${subKegiatan.tahun}`,
			{ formula: `=${sanitizeCellName({ idx: idxSubGiat, suffix: 'jmlBlSub' })}` }
		],
		[`Alokasi ${subKegiatan.tahun + 1}`, subKegiatan.paguNDepan]
	];
	const idxValue: Record<number, string> = {
		9: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'dana' })}`,
		10: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'lokasi' })}`,
		13: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'paguNLalu' })}`,
		14: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'pagu' })}`,
		15: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'paguNDepan' })}`
	};
	rowsData.forEach(([label, val], idx) => {
		const r = ws.addRow([label, '', ':', val]);
		ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.kode2.number);
		ws.mergeCellsWithoutStyle(r.number, COLS.uraian.number, r.number, COLS.jumlah.number);
		applyRowBorder({
			row: r,
			isFirstRow: idx === 0,
			isLastRow: idx === rowsData.length - 1,
			wrap: [COLS.uraian.number]
		});
		const cellVal = r.getCell(COLS.uraian.number);
		cellVal.numFmt = idx >= 13 ? CURRENCY_FORMAT : '@';
		setHorizontal(cellVal, 'left');

		const cellName = idxValue[idx];
		if (cellName) {
			cellVal.name = cellName;
		}
	});

	ws.addRow([]);
};

const renderIndikator = (ws: Worksheet, subKegiatan: LapRkaSubGiatItem, numSubGiat: number) => {
	const headerRow = ws.addRow(['Indikator dan Tolak Ukur Kinerja Kegiatan']);
	ws.mergeCellsWithoutStyle(
		headerRow.number,
		COLS.kode1.number,
		headerRow.number,
		COLS.jumlah.number
	);
	applyRowBorder({ row: headerRow, isTitle: true });

	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Indikator';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Tolok Ukur Kinerja';
	ws.getCell(h1.number, COLS.harga.number).value = 'Target Kinerja';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h1.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h1.number, COLS.satuan.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.harga.number, h1.number, COLS.jumlah.number);

	applyRowBorder({ row: h1, isTitle: true });

	// Capaian Program
	const cap = subKegiatan.capaian || [];
	const arrCap = Array.from({ length: Math.max(cap.length, 1) }, (_, i) =>
		fillArray(9, {
			[COLS.kode1.number]: i === 0 ? 'Capaian Program' : undefined,
			[COLS.uraian.number]: cap?.[i]?.tolakUkur || '-',
			[COLS.harga.number]: cap?.[i]?.targetTeks || '-'
		})
	);
	const rCaps = ws.addRows(arrCap);
	rCaps.forEach((rCap, i) => {
		if (i === 0) {
			ws.mergeCellsWithoutStyle(
				rCap.number,
				COLS.kode1.number,
				rCap.number + arrCap.length - 1,
				COLS.kode3.number
			);
		}
		ws.mergeCellsWithoutStyle(rCap.number, COLS.uraian.number, rCap.number, COLS.satuan.number);
		ws.mergeCellsWithoutStyle(rCap.number, COLS.harga.number, rCap.number, COLS.jumlah.number);
	});

	// Masukkan
	const arrMas = fillArray(9, {
		[COLS.kode1.number]: 'Masukan',
		[COLS.uraian.number]: 'Dana yang dibutuhkan',
		[COLS.harga.number]: { formula: `=${sanitizeCellName({ idx: numSubGiat, suffix: 'jmlBlSub' })}` }
	});
	const rMas = ws.addRow(arrMas);
	ws.mergeCellsWithoutStyle(rMas.number, COLS.kode1.number, rMas.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(rMas.number, COLS.uraian.number, rMas.number, COLS.satuan.number);
	rMas.getCell(COLS.harga.number).numFmt = CURRENCY_FORMAT;
	ws.mergeCellsWithoutStyle(rMas.number, COLS.harga.number, rMas.number, COLS.jumlah.number);

	// Keluaran
	const out = subKegiatan.output || [];
	const arrOut = Array.from({ length: Math.max(out.length, 1) }, (_, i) =>
		fillArray(9, {
			[COLS.kode1.number]: i === 0 ? 'Keluaran' : undefined,
			[COLS.uraian.number]: out?.[i]?.tolakUkur || '-',
			[COLS.harga.number]: out?.[i]?.targetTeks || '-'
		})
	);
	const rOuts = ws.addRows(arrOut);
	rOuts.forEach((rOut, i) => {
		if (i === 0) {
			ws.mergeCellsWithoutStyle(
				rOut.number,
				COLS.kode1.number,
				rOut.number + arrOut.length - 1,
				COLS.kode3.number
			);
		}
		ws.mergeCellsWithoutStyle(rOut.number, COLS.uraian.number, rOut.number, COLS.satuan.number);
		ws.mergeCellsWithoutStyle(rOut.number, COLS.harga.number, rOut.number, COLS.jumlah.number);
	});

	// Hasil Kegiatan
	const has = subKegiatan.hasil?.length ? subKegiatan.hasil : subKegiatan.outputGiat || [];
	const arrHas = Array.from({ length: Math.max(has.length, 1) }, (_, i) =>
		fillArray(9, {
			[COLS.kode1.number]: i === 0 ? 'Hasil' : undefined,
			[COLS.uraian.number]: has?.[i]?.tolakUkur || '-',
			[COLS.harga.number]: has?.[i]?.targetTeks || '-'
		})
	);
	const rHass = ws.addRows(arrHas);
	rHass.forEach((rHas, i) => {
		if (i === 0) {
			ws.mergeCellsWithoutStyle(
				rHas.number,
				COLS.kode1.number,
				rHas.number + arrHas.length - 1,
				COLS.kode3.number
			);
		}
		ws.mergeCellsWithoutStyle(rHas.number, COLS.uraian.number, rHas.number, COLS.satuan.number);
		ws.mergeCellsWithoutStyle(rHas.number, COLS.harga.number, rHas.number, COLS.jumlah.number);
	});

	const allIndRows = [...rCaps, rMas, ...rOuts, ...rHass];
	allIndRows.forEach((r, i) => {
		setHorizontal(r.getCell(COLS.harga.number), 'center');

		const isFirstRow = i === 0;
		const isLastRow = i === allIndRows.length - 1;
		applyRowBorder({ row: r, isFirstRow, isLastRow, wrap: [COLS.uraian.number, COLS.harga.number] });
	});

	ws.addRow([]);
};

const renderInfoSubKegiatan = (
	ws: Worksheet,
	subKegiatan: LapRkaSubGiatItem,
	numSubGiat: number
) => {
	const h = ws.addRow(['Rincian Anggaran Belanja Kegiatan Satuan Kerja Perangkat Daerah']);
	ws.mergeCellsWithoutStyle(h.number, 1, h.number, COLS.jumlah.number);
	applyRowBorder({ row: h, isTitle: true });
	const rekapSheet = {
		text: 'Sheet Rekap Belanja',
		hyperlink: `#${sanitizeCellName({ idx: numSubGiat, suffix: 'rekap' })}`,
		tooltip: 'Klik untuk menuju Sheet Rekap Belanja'
	};
	const rSub = fillArray(COLS.jumlah.number + 2, {
		[COLS.kode1.number]: 'Sub Kegiatan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: `${subKegiatan.kodeSubGiat} ${subKegiatan.namaSubGiat}`,
		[COLS.jumlah.number + 2]: rekapSheet
	});
	const rDana = fillArray(COLS.jumlah.number, {
		[COLS.kode1.number]: 'Sumber Pendanaan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.dana?.map((d) => d.nama).join(', ') || '-'
	});
	const rLok = fillArray(COLS.jumlah.number, {
		[COLS.kode1.number]: 'Lokasi',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.lokasi?.join(', ') || '-'
	});
	const rWaktu = fillArray(COLS.jumlah.number, {
		[COLS.kode1.number]: 'Waktu Pelaksanaan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]:
			subKegiatan.waktuAwal && subKegiatan.waktuAkhir
				? `${formatMonth(subKegiatan.waktuAwal)} s.d ${formatMonth(subKegiatan.waktuAkhir)}`
				: '-'
	});
	const rOut = fillArray(COLS.jumlah.number, {
		[COLS.kode1.number]: 'Keluaran Sub Kegiatan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.output?.map((t) => t.tolakUkur).join(', ') || '-'
	});
	const rKet = fillArray(COLS.jumlah.number, {
		[COLS.kode1.number]: 'Keterangan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.tag?.map((t) => t.tag).join(', ') || '-'
	});

	const infoRows = [rSub, rDana, rLok, rWaktu, rOut, rKet];

	infoRows.forEach((val, i) => {
		const r = ws.addRow(val);
		ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.kode2.number);
		ws.mergeCellsWithoutStyle(r.number, COLS.uraian.number, r.number, COLS.jumlah.number);
		const isFirstRow = i === 0;
		const isLastRow = i === infoRows.length - 1;
		applyRowBorder({
			row: r,
			isFirstRow,
			isLastRow,
			wrap: [COLS.uraian.number],
			maxCol: COLS.jumlah.number
		});
	});
	ws.getCell(h.number + 1, COLS.uraian.number).name = sanitizeCellName({
		idx: numSubGiat,
		suffix: 'rinciSub'
	});
	ws.addRow([]);
};

const renderHeaderTable = (ws: Worksheet) => {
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

const renderBodyTableMurni = async (params: RenderBodyTableParams) => {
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

type GenerateSheetRkaRinciMurniParams = {
	itemGiat: LapRkaSubGiatItem;
	numGiat: number;
	workbook: Workbook;
	excelFormulaType: 'sum' | 'subtotal';
	tapdCount: number;
	isDummy?: boolean;
};

export const generateSheetRkaRinciMurni = async (params: GenerateSheetRkaRinciMurniParams) => {
	const { itemGiat, numGiat, workbook, excelFormulaType, tapdCount, isDummy } = params;
	const rawSheetName = `${numGiat}_${itemGiat.kodeSubGiat || ''}_${itemGiat.namaSubGiat || ''}`;
	const safeSheetName = rawSheetName.replace(/[<>:"/\\|?*[\]]/g, '_').substring(0, 31);
	const ws = workbook.addWorksheet(safeSheetName || `SubGiat_${numGiat}`, {
		properties: isDummy ? { tabColor: { argb: 'FF000000' } } : undefined
	});

	ws.columns = Object.values(COLS) as Partial<Column>[];

	renderFormulirHeader({ cols: COLS, lastCol: COLS.jumlah.number, rightCol: COLS.pajak.number, ws });
	renderMetadata(ws, itemGiat, numGiat);
	renderIndikator(ws, itemGiat, numGiat);
	renderInfoSubKegiatan(ws, itemGiat, numGiat);

	const { startHeaderRow, endHeaderRow } = renderHeaderTable(ws);
	const startDataRow = endHeaderRow + 1;

	renderBodyTableMurni({ numGiat, rincian: itemGiat.rincian, startDataRow, ws, excelFormulaType });
	renderTtdKepala(ws, { start: COLS.harga.number, last: COLS.jumlah.number });
	const lastRow = renderPembahasanAndTapd({
		ws,
		tapdCount,
		cols: {
			nama: COLS.kode2.number,
			nip: COLS.koefisien.number,
			jabatan: COLS.harga.number,
			ttd: COLS.pajak.number,
			last: COLS.jumlah.number
		}
	});
	adjustMergedRowHeights(ws);
	setPageSetup({
		headerStartRow: startHeaderRow,
		headerEndRow: endHeaderRow,
		worksheet: ws,
		orientation: 'portrait',
		lastColumn: COLS.jumlah.number,
		footerText: `${itemGiat?.kodeSubGiat || ''} - ${itemGiat?.namaSubGiat || ''}`
	});

	return lastRow;
};
