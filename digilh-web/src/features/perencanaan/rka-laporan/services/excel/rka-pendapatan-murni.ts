import type { CellValue, Workbook, Worksheet } from 'exceljs';

import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import { COUNT_TAPD, getLaporanRkaOption } from '../../constants';
import type { LapRkaPendapatan } from '../../types';
import {
	addJumlahConditionalFormatting,
	CURRENCY_FORMAT,
	computePendapatanResults,
	FONT,
	getGroupFormula,
	renderFormulirHeader,
	renderPembahasanAndTapd,
	renderTtdKepala,
	setPageSetup
} from './helpers';
import { adjustMergedRowHeights } from './row-height';

const COLS = {
	kode1: { key: 'kd_1', width: 3.77, letter: 'A', number: 1, style: { font: FONT } },
	kode2: { key: 'kd_2', width: 12.77, letter: 'B', number: 2, style: { font: FONT } },
	kode3: { key: 'kd_3', width: 1.77, letter: 'C', number: 3, style: { font: FONT } },
	uraian: { key: 'uraian', width: 25.77, letter: 'D', number: 4, style: { font: FONT } },
	koefisien: { key: 'koefisien', width: 8.77, letter: 'E', number: 5, style: { font: FONT } },
	satuan: { key: 'satuan', width: 9.77, letter: 'F', number: 6, style: { font: FONT } },
	harga: { key: 'harga', width: 14.77, letter: 'G', number: 7, style: { font: FONT } },
	jumlah: { key: 'jumlah', width: 14.77, letter: 'H', number: 8, style: { font: FONT } }
};

const renderOrganisasi = (ws: Worksheet, data: LapRkaPendapatan) => {
	const rOrg = ws.addRow([
		'Organisasi',
		'',
		':',
		`${data.rkaSkpd?.kodeSkpd || ''}  ${data.rkaSkpd?.namaSkpd || ''}`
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
	const mainHeaderRow = ws.addRow([option.header_pendapatan]);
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
	ws.getCell(h1.number, COLS.koefisien.number).value = 'Rincian Perhitungan';
	ws.getCell(h1.number, COLS.jumlah.number).value = 'Jumlah\n(Rp)';

	const h2 = ws.addRow([]);
	ws.getCell(h2.number, COLS.koefisien.number).value = 'Koefisien';
	ws.getCell(h2.number, COLS.satuan.number).value = 'Satuan';
	ws.getCell(h2.number, COLS.harga.number).value = 'Harga';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h2.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.koefisien.number, h1.number, COLS.harga.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.jumlah.number, h2.number, COLS.jumlah.number);

	applyRowBorder({ row: h1, isLastRow: false, isHeader: true, wrap: [COLS.jumlah.number] });
	applyRowBorder({ row: h2, isFirstRow: false, isHeader: true });
	return { headerStartRow: h1.number, headerEndRow: h2.number };
};

const renderBodyTable = (
	ws: Worksheet,
	data: LapRkaPendapatan,
	dataStartRow: number,
	excelFormulaType: 'sum' | 'subtotal'
) => {
	const rowResults = computePendapatanResults(data.rincian, excelFormulaType);

	data.rincian?.forEach((item, index) => {
		const currentRow = dataStartRow + index;
		const isHeaderGroup = item.group !== 9;

		let formulaVal: CellValue = 0;

		if (isHeaderGroup) {
			const subFormula = getGroupFormula({
				items: data.rincian || [],
				currentIndex: index,
				startDataRow: dataStartRow,
				colLetter: COLS.jumlah.letter,
				formulaType: excelFormulaType
			});
			formulaVal = { formula: subFormula, result: rowResults[index] ?? 0 };
		} else {
			formulaVal = {
				formula: `=${COLS.koefisien.letter}${currentRow}*${COLS.harga.letter}${currentRow}`,
				result: rowResults[index] ?? 0
			};
		}

		const row = ws.addRow([]);
		if (isHeaderGroup) {
			const uraianText =
				item.group === 7
					? `[ # ] ${item.uraian}`
					: item.group === 8
						? `[ - ] ${item.uraian}`
						: item.uraian;
			ws.getCell(row.number, COLS.kode1.number).value = item.group <= 6 ? item.kode || '' : '';
			ws.getCell(row.number, COLS.uraian.number).value = uraianText;
			ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode3.number);
			ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.harga.number);
			if (item.group <= 3 || item.group === 10) {
				const suffix = item.group === 10 ? 'total' : item.kode;
				row.getCell(COLS.jumlah.letter).name = sanitizeCellName({ suffix, idx: 'P' });
			}
		} else {
			ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode3.number);
			ws.getCell(row.number, COLS.uraian.number).value = item.uraian;

			ws.getCell(row.number, COLS.koefisien.number).value = item.volume || 0;
			ws.getCell(row.number, COLS.satuan.number).value = item.satuan || '-';
			ws.getCell(row.number, COLS.harga.number).value = item.nilai || 0;
		}

		ws.getCell(row.number, COLS.jumlah.number).value = formulaVal;

		if (!isHeaderGroup) {
			setHorizontal(ws.getCell(row.number, COLS.koefisien.number), 'center');
			setHorizontal(ws.getCell(row.number, COLS.satuan.number), 'center');

			const cellHrg = ws.getCell(row.number, COLS.harga.number);
			cellHrg.numFmt = CURRENCY_FORMAT;
			setHorizontal(cellHrg, 'right');
		}

		const cellJml = ws.getCell(row.number, COLS.jumlah.number);
		cellJml.numFmt = CURRENCY_FORMAT;
		setHorizontal(cellJml, 'right');
		addJumlahConditionalFormatting(ws, cellJml);
		const isFirstRow = index === 0;
		const isLastRow = index === data.rincian?.length - 1;
		applyRowBorder({ row, bold: isHeaderGroup, isFirstRow, isLastRow, wrap: [COLS.uraian.number] });
	});
	const rBlank = ws.addRow([]);
	rBlank.height = 6;
	return rBlank.number;
};

export const generateSheetRkaPendapatanMurni = async (
	workbook: Workbook,
	dataPendapatan: LapRkaPendapatan,
	excelFormulaType: 'sum' | 'subtotal'
) => {
	const worksheet = workbook.addWorksheet('Pendapatan');

	renderFormulirHeader({
		cols: COLS,
		lastCol: COLS.jumlah.number,
		rightCol: COLS.harga.number,
		title: 'PENDAPATAN SKPD',
		ws: worksheet
	});
	renderOrganisasi(worksheet, dataPendapatan);

	const { headerEndRow, headerStartRow } = renderHeaderTable(worksheet);

	renderBodyTable(worksheet, dataPendapatan, headerEndRow + 1, excelFormulaType);
	renderTtdKepala(worksheet, { start: COLS.koefisien.number, last: COLS.jumlah.number });
	renderPembahasanAndTapd({
		ws: worksheet,
		tapdCount: dataPendapatan.anggotaTapd?.length || COUNT_TAPD,
		cols: {
			nama: COLS.kode2.number,
			nip: COLS.koefisien.number,
			jabatan: COLS.harga.number,
			ttd: COLS.jumlah.number,
			last: COLS.jumlah.number
		}
	});
	adjustMergedRowHeights(worksheet);
	setPageSetup({
		headerStartRow,
		worksheet,
		orientation: 'portrait',
		headerEndRow,
		footerText: `Pendapatan SKPD - ${dataPendapatan.rkaSkpd?.kodeSkpd || ''} - ${dataPendapatan.rkaSkpd?.namaSkpd || ''}`
	});
};
