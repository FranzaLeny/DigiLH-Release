import type { Workbook, Worksheet } from 'exceljs';

import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import { COUNT_TAPD, getLaporanRkaOption } from '../../constants';
import type { LapRkaPendapatan, LapRkaSubGiat } from '../../types';
import {
	addJumlahConditionalFormatting,
	buildSkpdBaselineByKode,
	CURRENCY_FORMAT,
	FONT,
	renderFormulirHeader,
	renderPembahasanAndTapd,
	renderTtdKepala,
	type SkpdSheetOptions,
	setPageSetup
} from './helpers';
import { adjustMergedRowHeights } from './row-height';
import { buildRingkasanTree } from './tree-builder';

const COLS = {
	kode1: { key: 'kd_1', width: 3.77, letter: 'A', number: 1, style: { font: FONT } },
	kode2: { key: 'kd_2', width: 13.77, letter: 'B', number: 2, style: { font: FONT } },
	kode3: { key: 'kd_3', width: 3.77, letter: 'C', number: 3, style: { font: FONT } },
	uraian: { key: 'uraian', width: 30.77, letter: 'D', number: 4, style: { font: FONT } },
	sblm: { key: 'sblm_1', width: 20.77, letter: 'E', number: 5, style: { font: FONT } },
	ssdh: { key: 'ssdh_1', width: 20.77, letter: 'F', number: 6, style: { font: FONT } },
	selisihRp: { key: 'rp', width: 20.77, letter: 'G', number: 7, style: { font: FONT } },
	selisihPct: { key: 'pct', width: 20.77, letter: 'H', number: 8, style: { font: FONT } }
};

const renderOrganisasi = (ws: Worksheet, dataSubGiat: LapRkaSubGiat) => {
	const rOrg = ws.addRow([
		'Organisasi',
		'',
		':',
		`${dataSubGiat.rkaSkpd?.kodeSkpd || ''}  ${dataSubGiat.rkaSkpd?.namaSkpd || ''}`
	]);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.kode1.number, rOrg.number, COLS.kode2.number);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.uraian.number, rOrg.number, COLS.selisihPct.number);
	rOrg.eachCell((cell) => {
		cell.font = { ...cell.font, bold: true };
	});
};

const renderHeaderTable = (ws: Worksheet) => {
	const option = getLaporanRkaOption('rkpa');
	const mainHeaderRow = ws.addRow([option.header_rekap_bl]);
	mainHeaderRow.font = { ...FONT, bold: true };
	ws.mergeCellsWithoutStyle(
		mainHeaderRow.number,
		COLS.kode1.number,
		mainHeaderRow.number,
		COLS.selisihPct.number
	);
	applyRowBorder({ row: mainHeaderRow, isTitle: true });

	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(h1.number, COLS.kode3.number).value = 'Uraian';
	ws.getCell(h1.number, COLS.sblm.number).value = 'Sebelum';
	ws.getCell(h1.number, COLS.ssdh.number).value = 'Sesudah';
	ws.getCell(h1.number, COLS.selisihRp.number).value = 'Bertambah / (Berkurang)';

	const h2 = ws.addRow([]);
	ws.getCell(h2.number, COLS.sblm.number).value = 'Jumlah (Rp)';
	ws.getCell(h2.number, COLS.ssdh.number).value = 'Jumlah (Rp)';
	ws.getCell(h2.number, COLS.selisihRp.number).value = '(Rp)';
	ws.getCell(h2.number, COLS.selisihPct.number).value = '(%)';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h2.number, COLS.kode2.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.kode3.number, h2.number, COLS.uraian.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.selisihRp.number, h1.number, COLS.selisihPct.number);

	applyRowBorder({
		row: h1,
		isHeader: true,
		isFirstRow: true,
		isLastRow: false,
		wrap: [COLS.selisihRp.number]
	});
	applyRowBorder({
		row: h2,
		isHeader: true,
		isFirstRow: false,
		isLastRow: true,
		wrap: [COLS.ssdh.number, COLS.sblm.number]
	});
	return { headerStartRow: h1.number, headerEndRow: h2.number };
};

const renderBodyTable = (
	ws: Worksheet,
	dataSubGiat: LapRkaSubGiat,
	dataPendapatan: LapRkaPendapatan,
	dataStartRow: number,
	options?: SkpdSheetOptions
) => {
	const flatRingkasan = buildRingkasanTree(dataSubGiat, dataPendapatan);
	const countSubGiat = dataSubGiat.subKegiatanList?.length || 0;
	const totalItems = flatRingkasan.length || 1;
	const baselineMap = buildSkpdBaselineByKode({ dataSubGiat, dataPendapatan, options });

	flatRingkasan.forEach((item, index) => {
		const currentRow = dataStartRow + index;
		const isHeaderGroup = item.group <= 2;

		let formulaSblm: string | undefined;
		let formulaSsdh: string | undefined;

		if (item.kode.startsWith('5')) {
			const sumsSblm = Array.from(
				{ length: countSubGiat },
				(_, i) => `IFERROR(${sanitizeCellName({ idx: i + 1, isSblm: true, suffix: item.kode })},0)`
			).join('+');
			const sumsSsdh = Array.from(
				{ length: countSubGiat },
				(_, i) => `IFERROR(${sanitizeCellName({ idx: i + 1, suffix: item.kode })},0)`
			).join('+');
			formulaSblm = sumsSblm ? `=(${sumsSblm})` : undefined;
			formulaSsdh = sumsSsdh ? `=(${sumsSsdh})` : undefined;
		}
		if (item.kode.startsWith('4')) {
			const sumsSblm = `IFERROR(${sanitizeCellName({ idx: 'P', isSblm: true, suffix: item.kode })},0)`;
			const sumsSsdh = `IFERROR(${sanitizeCellName({ idx: 'P', suffix: item.kode })},0)`;
			formulaSblm = sumsSblm ? `=(${sumsSblm})` : undefined;
			formulaSsdh = sumsSsdh ? `=(${sumsSsdh})` : undefined;
		}

		const row = ws.addRow([]);

		ws.getCell(row.number, COLS.kode1.number).value = item.kode;
		ws.getCell(row.number, COLS.kode3.number).value = item.uraian;
		ws.getCell(row.number, COLS.sblm.number).value = formulaSblm ? { formula: formulaSblm } : 0;
		ws.getCell(row.number, COLS.ssdh.number).value = formulaSsdh
			? { formula: formulaSsdh, result: baselineMap.get(item.kode) ?? 0 }
			: 0;

		ws.getCell(row.number, COLS.selisihRp.number).value = {
			formula: `=${COLS.ssdh.letter}${currentRow}-${COLS.sblm.letter}${currentRow}`
		};
		ws.getCell(row.number, COLS.selisihPct.number).value = {
			formula: `=IF(${COLS.sblm.letter}${currentRow}=0, 0, (${COLS.selisihRp.letter}${currentRow}/${COLS.sblm.letter}${currentRow}))`
		};

		ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode2.number);
		ws.mergeCellsWithoutStyle(row.number, COLS.kode3.number, row.number, COLS.uraian.number);

		const isFirstRow = index === 0;
		const isLastRow = index === totalItems - 1;
		applyRowBorder({
			row,
			bold: isHeaderGroup,
			isFirstRow,
			isLastRow,
			wrap: [COLS.kode3.number, COLS.uraian.number]
		});

		[COLS.sblm.number, COLS.ssdh.number, COLS.selisihRp.number].forEach((c) => {
			const cell = ws.getCell(row.number, c);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});

		addJumlahConditionalFormatting(ws, ws.getCell(row.number, COLS.ssdh.number));

		const cellPct = ws.getCell(row.number, COLS.selisihPct.number);
		cellPct.numFmt = '0.00%';
		setHorizontal(cellPct, 'right');
	});
};

export const generateSheetRkaSkpdPerubahan = async (
	workbook: Workbook,
	dataSubGiat: LapRkaSubGiat,
	dataPendapatan: LapRkaPendapatan,
	options?: SkpdSheetOptions
) => {
	const worksheet = workbook.addWorksheet('SKPD');

	renderFormulirHeader({
		cols: COLS,
		lastCol: COLS.selisihPct.number,
		rightCol: COLS.ssdh.number,
		ws: worksheet
	});
	renderOrganisasi(worksheet, dataSubGiat);

	const { headerStartRow, headerEndRow } = renderHeaderTable(worksheet);
	const dataStartRow = headerEndRow + 1;

	renderBodyTable(worksheet, dataSubGiat, dataPendapatan, dataStartRow, options);
	renderTtdKepala(worksheet, { start: COLS.sblm.number, last: COLS.selisihPct.number });
	renderPembahasanAndTapd({
		ws: worksheet,
		tapdCount: dataSubGiat.anggotaTapd?.length || COUNT_TAPD,
		cols: {
			nama: COLS.kode2.number,
			nip: COLS.sblm.number,
			jabatan: COLS.selisihRp.number,
			ttd: COLS.selisihPct.number,
			last: COLS.selisihPct.number
		}
	});
	adjustMergedRowHeights(worksheet);
	setPageSetup({
		headerStartRow,
		headerEndRow,
		worksheet,
		orientation: 'landscape',
		footerText: `Ringkasan SKPD - ${dataSubGiat.rkaSkpd?.kodeSkpd || ''} - ${dataSubGiat.rkaSkpd?.namaSkpd || ''}`
	});
};
