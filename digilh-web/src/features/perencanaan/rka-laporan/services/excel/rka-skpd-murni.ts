import type { Workbook, Worksheet } from 'exceljs';

import { applyRowBorder, setHorizontal } from '@/shared/utils/excel';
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
	kode2: { key: 'kd_2', width: 10.77, letter: 'B', number: 2, style: { font: FONT } },
	kode3: { key: 'kd_3', width: 3.77, letter: 'C', number: 3, style: { font: FONT } },
	uraian: { key: 'uraian', width: 15.77, letter: 'D', number: 4, style: { font: FONT } },
	nip: { key: 'nip', width: 30.77, letter: 'E', number: 5, style: { font: FONT } },
	jabatan: { key: 'jabatan', width: 13.77, letter: 'F', number: 6, style: { font: FONT } },
	jumlah: { key: 'jumlah', width: 16.77, letter: 'G', number: 7, style: { font: FONT } }
};

const renderOrganisasi = (ws: Worksheet, dataSubGiat: LapRkaSubGiat) => {
	const rOrg = ws.addRow([
		'Organisasi',
		'',
		':',
		`${dataSubGiat.rkaSkpd?.kodeSkpd || ''}  ${dataSubGiat.rkaSkpd?.namaSkpd || ''}`
	]);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.kode1.number, rOrg.number, COLS.kode2.number);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.uraian.number, rOrg.number, COLS.jumlah.number);
	rOrg.eachCell((cell) => {
		cell.font = { ...cell.font, bold: true };
	});
	ws.addRow([]);
};

const renderHeaderTable = (ws: Worksheet) => {
	const option = getLaporanRkaOption('rka');
	const mainHeaderRow = ws.addRow([option.header_rekap_bl]);
	mainHeaderRow.font = { ...FONT, bold: true };
	ws.mergeCellsWithoutStyle(
		mainHeaderRow.number,
		COLS.kode1.number,
		mainHeaderRow.number,
		COLS.jumlah.number
	);
	applyRowBorder({ row: mainHeaderRow, isTitle: true });

	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(h1.number, COLS.jumlah.number).value = 'Jumlah (Rp)';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h1.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h1.number, COLS.jabatan.number);

	applyRowBorder({ row: h1, isHeader: true, isFirstRow: true, isLastRow: false });
	return { headerStartRow: h1.number, headerEndRow: h1.number };
};

const renderBodyTable = (
	ws: Worksheet,
	dataSubGiat: LapRkaSubGiat,
	dataPendapatan: LapRkaPendapatan,
	options?: SkpdSheetOptions
) => {
	const flatRingkasan = buildRingkasanTree(dataSubGiat, dataPendapatan);
	const countSubGiat = dataSubGiat.subKegiatanList?.length || 0;
	const baselineMap = buildSkpdBaselineByKode({ dataSubGiat, dataPendapatan, options });

	const totalItems = flatRingkasan.length || 1;
	flatRingkasan.forEach((item, index) => {
		const isHeaderGroup = item.group <= 2;

		let formulaVal: string | undefined;

		if (item.kode.startsWith('5')) {
			const sumsSsdh = Array.from(
				{ length: countSubGiat },
				(_, i) => `IFERROR(S${i + 1}_${item.kode.replace(/[^a-zA-Z0-9_.]/g, '_')},0)`
			).join('+');
			formulaVal = sumsSsdh ? `=(${sumsSsdh})` : undefined;
		}
		if (item.kode.startsWith('4')) {
			const sumsSsdh = `IFERROR(SP_${item.kode.replace(/[^a-zA-Z0-9_.]/g, '_')},0)`;
			formulaVal = sumsSsdh ? `=(${sumsSsdh})` : undefined;
		}

		const row = ws.addRow([]);
		ws.getCell(row.number, COLS.kode1.number).value = item.kode;
		ws.getCell(row.number, COLS.uraian.number).value = item.uraian;
		ws.getCell(row.number, COLS.jumlah.number).value = formulaVal
			? { formula: formulaVal, result: baselineMap.get(item.kode) ?? 0 }
			: 0;

		ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode3.number);
		ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.jabatan.number);

		const isFirstRow = index === 0;
		const isLastRow = index === totalItems - 1;
		applyRowBorder({ row, bold: isHeaderGroup, isFirstRow, isLastRow, wrap: [COLS.uraian.number] });

		const cell = ws.getCell(row.number, COLS.jumlah.number);
		cell.numFmt = CURRENCY_FORMAT;
		setHorizontal(cell, 'right');
		addJumlahConditionalFormatting(ws, cell);
	});
};

export const generateSheetRkaSkpdMurni = async (
	workbook: Workbook,
	dataSubGiat: LapRkaSubGiat,
	dataPendapatan: LapRkaPendapatan,
	options?: SkpdSheetOptions
) => {
	const worksheet = workbook.addWorksheet('SKPD');

	renderFormulirHeader({
		cols: COLS,
		lastCol: COLS.jumlah.number,
		rightCol: COLS.jabatan.number,
		ws: worksheet
	});
	renderOrganisasi(worksheet, dataSubGiat);

	const { headerStartRow, headerEndRow } = renderHeaderTable(worksheet);
	renderBodyTable(worksheet, dataSubGiat, dataPendapatan, options);
	renderTtdKepala(worksheet, { start: COLS.nip.number, last: COLS.jumlah.number });
	renderPembahasanAndTapd({
		ws: worksheet,
		tapdCount: dataSubGiat.anggotaTapd?.length || COUNT_TAPD,
		cols: {
			nama: COLS.kode2.number,
			nip: COLS.nip.number,
			jabatan: COLS.jabatan.number,
			ttd: COLS.jumlah.number,
			last: COLS.jumlah.number
		}
	});
	adjustMergedRowHeights(worksheet);
	setPageSetup({
		headerStartRow,
		headerEndRow,
		worksheet,
		orientation: 'portrait',
		footerText: `Ringkasan SKPD - ${dataSubGiat.rkaSkpd?.kodeSkpd || ''} - ${dataSubGiat.rkaSkpd?.namaSkpd || ''}`
	});
};
