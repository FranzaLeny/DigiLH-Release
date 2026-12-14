import type { Workbook, Worksheet } from 'exceljs';

import { applyRowBorder, setHorizontal } from '@/shared/utils/excel';
import { COUNT_TAPD, getLaporanRkaOption } from '../../constants';
import type { LapRkaSubGiat } from '../../types';
import {
	addJumlahConditionalFormatting,
	CURRENCY_FORMAT,
	FONT,
	getGroupFormula,
	renderFormulirHeader,
	renderPembahasanAndTapd,
	renderTtdKepala,
	setPageSetup
} from './helpers';
import { adjustMergedRowHeights } from './row-height';
import { buildRekapTree } from './tree-builder';

const COLS = {
	kode1: { key: 'kd_1', width: 3.77, letter: 'A', number: 1, style: { font: FONT } },
	kode2: { key: 'kd_2', width: 10.77, letter: 'B', number: 2, style: { font: FONT } },
	kode3: { key: 'kd_3', width: 1.77, letter: 'C', number: 3, style: { font: FONT } },
	uraian: { key: 'uraian', width: 25.77, letter: 'D', number: 4, style: { font: FONT } },
	sumberDana: { key: 'dana', width: 15.77, letter: 'E', number: 5, style: { font: FONT } },
	lokasi: { key: 'lokasi', width: 15.77, letter: 'F', number: 6, style: { font: FONT } },
	paguNLalu: { key: 'n_lalu', width: 6.77, letter: 'G', number: 7, style: { font: FONT } },
	operasi: { key: 'operasi', width: 18.77, letter: 'H', number: 8, style: { font: FONT } },
	modal: { key: 'modal', width: 18.77, letter: 'I', number: 9, style: { font: FONT } },
	btt: { key: 'btt', width: 18.77, letter: 'J', number: 10, style: { font: FONT } },
	transfer: { key: 'transfer', width: 18.77, letter: 'K', number: 11, style: { font: FONT } },
	jumlah: { key: 'jumlah', width: 22.77, letter: 'L', number: 12, style: { font: FONT } },
	paguNDepan: { key: 'n_depan', width: 18.77, letter: 'M', number: 13, style: { font: FONT } }
};

const renderOrganisasi = (ws: Worksheet, data: LapRkaSubGiat) => {
	const rOrg = ws.addRow([
		'Organisasi',
		'',
		':',
		`${data.rkaSkpd?.kodeSkpd || ''}  ${data.rkaSkpd?.namaSkpd || ''}`
	]);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.kode1.number, rOrg.number, COLS.kode2.number);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.uraian.number, rOrg.number, COLS.paguNDepan.number);
	rOrg.eachCell((cell) => {
		cell.font = { ...cell.font, bold: true };
	});

	ws.addRow([]);
};

const renderHeaderTable = (ws: Worksheet) => {
	const option = getLaporanRkaOption('rka');
	const mainHeaderRow = ws.addRow([option.header]);
	mainHeaderRow.font = { ...FONT, bold: true };
	ws.mergeCellsWithoutStyle(
		mainHeaderRow.number,
		COLS.kode1.number,
		mainHeaderRow.number,
		COLS.paguNDepan.number
	);
	applyRowBorder({ row: mainHeaderRow, isTitle: true });

	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(h1.number, COLS.sumberDana.number).value = 'Sumber Dana';
	ws.getCell(h1.number, COLS.lokasi.number).value = 'Lokasi';
	ws.getCell(h1.number, COLS.paguNLalu.number).value = 'T-1';
	ws.getCell(h1.number, COLS.operasi.number).value = 'Rincian Belanja';
	ws.getCell(h1.number, COLS.jumlah.number).value = 'Jumlah';
	ws.getCell(h1.number, COLS.paguNDepan.number).value = 'T+1';

	const h2 = ws.addRow([]);
	ws.getCell(h2.number, COLS.operasi.number).value = 'Belanja Operasi';
	ws.getCell(h2.number, COLS.modal.number).value = 'Belanja Modal';
	ws.getCell(h2.number, COLS.btt.number).value = 'Belanja BTT';
	ws.getCell(h2.number, COLS.transfer.number).value = 'Belanja Transfer';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h2.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h2.number, COLS.uraian.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.sumberDana.number, h2.number, COLS.sumberDana.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.lokasi.number, h2.number, COLS.lokasi.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.paguNLalu.number, h2.number, COLS.paguNLalu.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.operasi.number, h1.number, COLS.transfer.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.jumlah.number, h2.number, COLS.jumlah.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.paguNDepan.number, h2.number, COLS.paguNDepan.number);

	applyRowBorder({ row: h1, isHeader: true, isFirstRow: true, isLastRow: false });
	applyRowBorder({ row: h2, isHeader: true, isFirstRow: false, isLastRow: true, wrap: true });
	return { headerStartRow: h1.number, headerEndRow: h2.number };
};

const renderBodyTable = (
	ws: Worksheet,
	data: LapRkaSubGiat,
	dataStartRow: number,
	excelFormulaType: 'sum' | 'subtotal',
	hasRincianSheet = true
) => {
	const flatTree = buildRekapTree(data, { hasRincianSheet, excelFormulaType });
	const totalItems = flatTree.length || 1;
	const formulaType = excelFormulaType;

	flatTree.forEach((item, index) => {
		const currentRow = dataStartRow + index;
		const isSkpd = item.group <= 1;
		const isLeaf = item.group === 6;
		const isHeaderGroup = item.group <= 5;

		const row = ws.addRow([]);

		ws.getCell(row.number, COLS.uraian.number).value = item.uraian;

		if (isLeaf) {
			const kodeCell = ws.getCell(row.number, COLS.kode1.number);
			kodeCell.value = {
				text: item.kode,
				hyperlink: `#${item.sheetLink}`,
				tooltip: 'Klik untuk menuju Sheet Sub Kegiatan'
			};
			kodeCell.name = item.rowName;
			ws.getCell(row.number, COLS.sumberDana.number).value = item.sumberDana;
			ws.getCell(row.number, COLS.lokasi.number).value = item.lokasi;
			ws.getCell(row.number, COLS.paguNLalu.number).value = item.paguNLalu;
			ws.getCell(row.number, COLS.operasi.number).value =
				typeof item.paguOperasiSesudah === 'object'
					? { ...item.paguOperasiSesudah, result: item.initialOperasi }
					: item.paguOperasiSesudah;
			ws.getCell(row.number, COLS.modal.number).value =
				typeof item.paguModalSesudah === 'object'
					? { ...item.paguModalSesudah, result: item.initialModal }
					: item.paguModalSesudah;
			ws.getCell(row.number, COLS.btt.number).value =
				typeof item.paguBttSesudah === 'object'
					? { ...item.paguBttSesudah, result: item.initialBtt }
					: item.paguBttSesudah;
			ws.getCell(row.number, COLS.transfer.number).value =
				typeof item.paguTransferSesudah === 'object'
					? { ...item.paguTransferSesudah, result: item.initialTransfer }
					: item.paguTransferSesudah;
			ws.getCell(row.number, COLS.paguNDepan.number).value = item.paguNDepan || 0;
		} else {
			ws.getCell(row.number, COLS.kode1.number).value = item.kode;
			isSkpd
				? ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.lokasi.number)
				: ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.lokasi.number);
			ws.getCell(row.number, COLS.paguNLalu.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.paguNLalu.letter,
					formulaType
				})
			};
			ws.getCell(row.number, COLS.operasi.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.operasi.letter,
					formulaType
				}),
				result: item.initialOperasi
			};
			ws.getCell(row.number, COLS.modal.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.modal.letter,
					formulaType
				}),
				result: item.initialModal
			};
			ws.getCell(row.number, COLS.btt.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.btt.letter,
					formulaType
				}),
				result: item.initialBtt
			};
			ws.getCell(row.number, COLS.transfer.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.transfer.letter,
					formulaType
				}),
				result: item.initialTransfer
			};
			ws.getCell(row.number, COLS.paguNDepan.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.paguNDepan.letter,
					formulaType
				})
			};
		}

		const jumlahCell = ws.getCell(row.number, COLS.jumlah.number);
		jumlahCell.value = {
			formula: `=SUM(${COLS.operasi.letter}${currentRow}:${COLS.transfer.letter}${currentRow})`,
			result: item.initialJumlah
		};

		if (!isSkpd)
			ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode3.number);

		const isFirstRow = index === 0;
		const isLastRow = index === totalItems - 1;
		applyRowBorder({
			row,
			bold: isHeaderGroup,
			isFirstRow,
			isLastRow,
			wrap: [COLS.uraian.number, COLS.sumberDana.number, COLS.lokasi.number]
		});

		[
			COLS.paguNLalu.number,
			COLS.operasi.number,
			COLS.modal.number,
			COLS.btt.number,
			COLS.transfer.number,
			COLS.jumlah.number,
			COLS.paguNDepan.number
		].forEach((c) => {
			const cell = ws.getCell(row.number, c);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});

		addJumlahConditionalFormatting(ws, jumlahCell);
	});
};

export const generateSheetRekapBelanjaMurni = async (
	workbook: Workbook,
	data: LapRkaSubGiat,
	excelFormulaType: 'sum' | 'subtotal',
	hasRincianSheet = true
) => {
	const worksheet = workbook.addWorksheet('Rekapitulasi Belanja');

	renderFormulirHeader({
		cols: COLS,
		lastCol: COLS.paguNDepan.number,
		rightCol: COLS.transfer.number,
		ws: worksheet
	});
	renderOrganisasi(worksheet, data);

	const { headerStartRow, headerEndRow } = renderHeaderTable(worksheet);
	const dataStartRow = headerEndRow + 1;

	renderBodyTable(worksheet, data, dataStartRow, excelFormulaType, hasRincianSheet);
	renderTtdKepala(worksheet, { start: COLS.btt.number, last: COLS.jumlah.number });
	renderPembahasanAndTapd({
		ws: worksheet,
		tapdCount: data.anggotaTapd?.length || COUNT_TAPD,
		cols: {
			nama: COLS.kode2.number,
			nip: COLS.sumberDana.number,
			jabatan: COLS.modal.number,
			ttd: COLS.jumlah.number,
			last: COLS.paguNDepan.number
		}
	});
	adjustMergedRowHeights(worksheet);
	setPageSetup({
		headerStartRow,
		headerEndRow,
		worksheet,
		orientation: 'landscape',
		footerText: `Rekapitulasi Belanja - ${data.rkaSkpd?.kodeSkpd || ''} - ${data.rkaSkpd?.namaSkpd || ''}`
	});
};
