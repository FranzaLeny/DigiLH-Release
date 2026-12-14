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
	kode1: { key: 'kd_1', width: 2.77, letter: 'A', number: 1, style: { font: FONT } },
	kode2: { key: 'kd_2', width: 10.77, letter: 'B', number: 2, style: { font: FONT } },
	kode3: { key: 'kd_3', width: 2.77, letter: 'C', number: 3, style: { font: FONT } },
	uraian: { key: 'uraian', width: 25.77, letter: 'D', number: 4, style: { font: FONT } },
	sumberDana: { key: 'dana', width: 15.77, letter: 'E', number: 5, style: { font: FONT } },
	lokasi: { key: 'lokasi', width: 15.77, letter: 'F', number: 6, style: { font: FONT } },
	paguNLalu: { key: 'n_lalu', width: 6.77, letter: 'G', number: 7, style: { font: FONT } },
	operasiSblm: { key: 'op_m', width: 12.77, letter: 'H', number: 8, style: { font: FONT } },
	modalSblm: { key: 'mod_m', width: 10.77, letter: 'I', number: 9, style: { font: FONT } },
	bttSblm: { key: 'btt_m', width: 8.77, letter: 'J', number: 10, style: { font: FONT } },
	transferSblm: { key: 'trf_m', width: 8.77, letter: 'K', number: 11, style: { font: FONT } },
	jumlahSblm: { key: 'jml_m', width: 12.77, letter: 'L', number: 12, style: { font: FONT } },
	operasiSsdh: { key: 'op', width: 12.77, letter: 'M', number: 13, style: { font: FONT } },
	modalSsdh: { key: 'mod', width: 10.77, letter: 'N', number: 14, style: { font: FONT } },
	bttSsdh: { key: 'btt', width: 8.77, letter: 'O', number: 15, style: { font: FONT } },
	transferSsdh: { key: 'trf', width: 8.77, letter: 'P', number: 16, style: { font: FONT } },
	jumlahSsdh: { key: 'jml', width: 12.77, letter: 'Q', number: 17, style: { font: FONT } },
	selisih: { key: 'selisih', width: 12.77, letter: 'R', number: 18, style: { font: FONT } },
	paguNDepan: { key: 'n_depan', width: 12.77, letter: 'S', number: 19, style: { font: FONT } }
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
	const option = getLaporanRkaOption('rkpa');
	const mainHeaderRow = ws.addRow([option.header]);
	mainHeaderRow.font = { ...FONT, bold: true };
	ws.mergeCellsWithoutStyle(
		mainHeaderRow.number,
		COLS.kode1.number,
		mainHeaderRow.number,
		COLS.paguNDepan.number
	);
	applyRowBorder({ row: mainHeaderRow, isTitle: true });
	ws.addRow([]);
	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Kode';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(h1.number, COLS.sumberDana.number).value = 'Sumber Dana';
	ws.getCell(h1.number, COLS.lokasi.number).value = 'Lokasi';
	ws.getCell(h1.number, COLS.paguNLalu.number).value = 'Tahun\n-1';
	ws.getCell(h1.number, COLS.operasiSblm.number).value = 'Tahun n';
	ws.getCell(h1.number, COLS.selisih.number).value = 'Bertambah/\n(Berkurang)';
	ws.getCell(h1.number, COLS.paguNDepan.number).value = 'Tahun+1';
	const h2 = ws.addRow([]);
	ws.getCell(h2.number, COLS.operasiSblm.number).value = 'Sebelum';
	ws.getCell(h2.number, COLS.operasiSsdh.number).value = 'Sesudah';
	const h3 = ws.addRow([]);
	ws.getCell(h3.number, COLS.operasiSblm.number).value = 'Belanja Operasi';
	ws.getCell(h3.number, COLS.modalSblm.number).value = 'Belanja Modal';
	ws.getCell(h3.number, COLS.bttSblm.number).value = 'Belanja Tak Terduga';
	ws.getCell(h3.number, COLS.transferSblm.number).value = 'Belanja Transfer';
	ws.getCell(h3.number, COLS.jumlahSblm.number).value = 'Jumlah (Rp)';

	ws.getCell(h3.number, COLS.operasiSsdh.number).value = 'Belanja Operasi';
	ws.getCell(h3.number, COLS.modalSsdh.number).value = 'Belanja Modal';
	ws.getCell(h3.number, COLS.bttSsdh.number).value = 'Belanja Tak Terduga';
	ws.getCell(h3.number, COLS.transferSsdh.number).value = 'Belanja Transfer';
	ws.getCell(h3.number, COLS.jumlahSsdh.number).value = 'Jumlah (Rp)';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h3.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h3.number, COLS.uraian.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.sumberDana.number, h3.number, COLS.sumberDana.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.lokasi.number, h3.number, COLS.lokasi.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.paguNLalu.number, h3.number, COLS.paguNLalu.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.operasiSblm.number, h1.number, COLS.jumlahSsdh.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.selisih.number, h3.number, COLS.selisih.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.paguNDepan.number, h3.number, COLS.paguNDepan.number);

	ws.mergeCellsWithoutStyle(h2.number, COLS.operasiSblm.number, h2.number, COLS.jumlahSblm.number);
	ws.mergeCellsWithoutStyle(h2.number, COLS.operasiSsdh.number, h2.number, COLS.jumlahSsdh.number);

	applyRowBorder({ row: h1, isHeader: true, isFirstRow: true, isLastRow: false, wrap: true });
	applyRowBorder({ row: h2, isHeader: true, isFirstRow: false, isLastRow: false });
	applyRowBorder({ row: h3, isHeader: true, isFirstRow: false, isLastRow: true, wrap: true });
	return { headerStartRow: h1.number, headerEndRow: h3.number };
};

const renderBodyTable = ({
	ws,
	data,
	dataStartRow,
	excelFormulaType,
	hasRincianSheet = true
}: {
	ws: Worksheet;
	data: LapRkaSubGiat;
	dataStartRow: number;
	excelFormulaType: 'sum' | 'subtotal';
	hasRincianSheet?: boolean;
}) => {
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
			ws.getCell(row.number, COLS.operasiSblm.number).value = item.paguOperasiSebelum;
			ws.getCell(row.number, COLS.modalSblm.number).value = item.paguModalSebelum;
			ws.getCell(row.number, COLS.bttSblm.number).value = item.paguBttSebelum;
			ws.getCell(row.number, COLS.transferSblm.number).value = item.paguTransferSebelum;
			ws.getCell(row.number, COLS.operasiSsdh.number).value =
				typeof item.paguOperasiSesudah === 'object'
					? { ...item.paguOperasiSesudah, result: item.initialOperasi }
					: item.paguOperasiSesudah;
			ws.getCell(row.number, COLS.modalSsdh.number).value =
				typeof item.paguModalSesudah === 'object'
					? { ...item.paguModalSesudah, result: item.initialModal }
					: item.paguModalSesudah;
			ws.getCell(row.number, COLS.bttSsdh.number).value =
				typeof item.paguBttSesudah === 'object'
					? { ...item.paguBttSesudah, result: item.initialBtt }
					: item.paguBttSesudah;
			ws.getCell(row.number, COLS.transferSsdh.number).value =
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
			ws.getCell(row.number, COLS.operasiSblm.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.operasiSblm.letter,
					formulaType
				})
			};
			ws.getCell(row.number, COLS.modalSblm.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.modalSblm.letter,
					formulaType
				})
			};
			ws.getCell(row.number, COLS.bttSblm.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.bttSblm.letter,
					formulaType
				})
			};
			ws.getCell(row.number, COLS.transferSblm.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.transferSblm.letter,
					formulaType
				})
			};
			ws.getCell(row.number, COLS.operasiSsdh.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.operasiSsdh.letter,
					formulaType
				}),
				result: item.initialOperasi
			};
			ws.getCell(row.number, COLS.modalSsdh.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.modalSsdh.letter,
					formulaType
				}),
				result: item.initialModal
			};
			ws.getCell(row.number, COLS.bttSsdh.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.bttSsdh.letter,
					formulaType
				}),
				result: item.initialBtt
			};
			ws.getCell(row.number, COLS.transferSsdh.number).value = {
				formula: getGroupFormula({
					items: flatTree,
					currentIndex: index,
					startDataRow: dataStartRow,
					colLetter: COLS.transferSsdh.letter,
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

		ws.getCell(row.number, COLS.jumlahSblm.number).value = {
			formula: `=SUM(${COLS.operasiSblm.letter}${currentRow}:${COLS.transferSblm.letter}${currentRow})`
		};
		const jumlahSsdhCell = ws.getCell(row.number, COLS.jumlahSsdh.number);
		jumlahSsdhCell.value = {
			formula: `=SUM(${COLS.operasiSsdh.letter}${currentRow}:${COLS.transferSsdh.letter}${currentRow})`,
			result: item.initialJumlah
		};
		ws.getCell(row.number, COLS.selisih.number).value = {
			formula: `=${COLS.jumlahSsdh.letter}${currentRow}-${COLS.jumlahSblm.letter}${currentRow}`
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
			COLS.operasiSblm.number,
			COLS.modalSblm.number,
			COLS.bttSblm.number,
			COLS.transferSblm.number,
			COLS.jumlahSblm.number,
			COLS.operasiSsdh.number,
			COLS.modalSsdh.number,
			COLS.bttSsdh.number,
			COLS.transferSsdh.number,
			COLS.jumlahSsdh.number,
			COLS.selisih.number,
			COLS.paguNDepan.number
		].forEach((c) => {
			const cell = ws.getCell(row.number, c);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});

		addJumlahConditionalFormatting(ws, jumlahSsdhCell);
	});
};

export const generateSheetRekapBelanjaPerubahan = async (
	workbook: Workbook,
	data: LapRkaSubGiat,
	excelFormulaType: 'sum' | 'subtotal',
	hasRincianSheet = true
) => {
	const worksheet = workbook.addWorksheet('Rekapitulasi Belanja');

	renderFormulirHeader({
		cols: COLS,
		lastCol: COLS.paguNDepan.number,
		rightCol: COLS.jumlahSsdh.number,
		ws: worksheet
	});
	renderOrganisasi(worksheet, data);

	const { headerStartRow, headerEndRow } = renderHeaderTable(worksheet);
	const dataStartRow = headerEndRow + 1;

	renderBodyTable({ ws: worksheet, data, dataStartRow, excelFormulaType, hasRincianSheet });
	renderTtdKepala(worksheet, { start: COLS.operasiSsdh.number, last: COLS.selisih.number });
	renderPembahasanAndTapd({
		ws: worksheet,
		tapdCount: data.anggotaTapd?.length || COUNT_TAPD,
		cols: {
			jabatan: COLS.jumlahSblm.number,
			last: COLS.paguNDepan.number,
			nip: COLS.paguNLalu.number,
			nama: COLS.kode2.number,
			ttd: COLS.transferSsdh.number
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
