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
	volumeMurni: { key: 'vol_murni', width: 7.77, letter: 'E', number: 5, style: { font: FONT } },
	satuanMurni: { key: 'sat_murni', width: 8.77, letter: 'F', number: 6, style: { font: FONT } },
	hargaMurni: { key: 'hrg_murni', width: 13.77, letter: 'G', number: 7, style: { font: FONT } },
	jumlahMurni: { key: 'jml_murni', width: 13.77, letter: 'H', number: 8, style: { font: FONT } },
	volume: { key: 'vol', width: 7.77, letter: 'I', number: 9, style: { font: FONT } },
	satuan: { key: 'sat', width: 8.77, letter: 'J', number: 10, style: { font: FONT } },
	harga: { key: 'hrg', width: 13.77, letter: 'K', number: 11, style: { font: FONT } },
	jumlah: { key: 'jml', width: 13.77, letter: 'L', number: 12, style: { font: FONT } },
	selisih: { key: 'selisih', width: 13.77, letter: 'M', number: 13, style: { font: FONT } }
};

const renderOrganisasi = (ws: Worksheet, data: LapRkaPendapatan) => {
	const rOrg = ws.addRow([
		'Organisasi',
		'',
		':',
		`${data.rkaSkpd?.kodeSkpd || ''}  ${data.rkaSkpd?.namaSkpd || ''}`
	]);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.kode1.number, rOrg.number, COLS.kode2.number);
	ws.mergeCellsWithoutStyle(rOrg.number, COLS.uraian.number, rOrg.number, COLS.selisih.number);
	rOrg.eachCell((cell) => {
		cell.font = { ...cell.font, bold: true };
	});
	ws.addRow([]);
};

const renderHeaderTable = (ws: Worksheet) => {
	const option = getLaporanRkaOption('rkpa');
	const mainHeaderRow = ws.addRow([option.header_pendapatan]);
	mainHeaderRow.font = { ...FONT, bold: true };
	ws.mergeCellsWithoutStyle(
		mainHeaderRow.number,
		COLS.kode1.number,
		mainHeaderRow.number,
		COLS.selisih.number
	);
	applyRowBorder({ row: mainHeaderRow, isTitle: true });

	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(h1.number, COLS.volumeMurni.number).value = 'Rincian Perhitungan';
	ws.getCell(h1.number, COLS.selisih.number).value = 'Bertambah / (Berkurang)';

	const h2 = ws.addRow([]);
	ws.getCell(h2.number, COLS.volumeMurni.number).value = 'Sebelum';
	ws.getCell(h2.number, COLS.volume.number).value = 'Sesudah';

	const h3 = ws.addRow([]);
	ws.getCell(h3.number, COLS.volumeMurni.number).value = 'Koefisien';
	ws.getCell(h3.number, COLS.satuanMurni.number).value = 'Satuan';
	ws.getCell(h3.number, COLS.hargaMurni.number).value = 'Harga';
	ws.getCell(h3.number, COLS.jumlahMurni.number).value = 'Jumlah (Rp)';

	ws.getCell(h3.number, COLS.volume.number).value = 'Koefisien';
	ws.getCell(h3.number, COLS.satuan.number).value = 'Satuan';
	ws.getCell(h3.number, COLS.harga.number).value = 'Harga';
	ws.getCell(h3.number, COLS.jumlah.number).value = 'Jumlah (Rp)';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h3.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.volumeMurni.number, h1.number, COLS.jumlah.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.selisih.number, h3.number, COLS.selisih.number);

	ws.mergeCellsWithoutStyle(h2.number, COLS.volumeMurni.number, h2.number, COLS.jumlahMurni.number);
	ws.mergeCellsWithoutStyle(h2.number, COLS.volume.number, h2.number, COLS.jumlah.number);

	applyRowBorder({
		row: h1,
		isHeader: true,
		isFirstRow: true,
		isLastRow: false,
		wrap: [COLS.jumlahMurni.number, COLS.selisih.number]
	});
	applyRowBorder({ row: h2, isHeader: true, isFirstRow: false, isLastRow: false });
	applyRowBorder({
		row: h3,
		isHeader: true,
		isFirstRow: false,
		isLastRow: true,
		wrap: [COLS.jumlahMurni.number, COLS.selisih.number]
	});
	return { headerStartRow: h1.number, headerEndRow: h3.number };
};

const renderBodyTable = ({
	ws,
	data,
	dataStartRow,
	excelFormulaType,
	isMurni
}: {
	ws: Worksheet;
	data: LapRkaPendapatan;
	dataStartRow: number;
	isMurni: boolean;
	excelFormulaType: 'sum' | 'subtotal';
}) => {
	const totalRincian = data.rincian?.length || 1;
	const formulaType = excelFormulaType;
	const rowResults = computePendapatanResults(data.rincian, excelFormulaType);

	data.rincian?.forEach((item, index) => {
		const currentRow = dataStartRow + index;
		const isHeaderGroup = item.group <= 8 || item.group === 10;

		let formulaSblm: CellValue = 0;
		let formulaSsdh: CellValue = 0;

		if (isHeaderGroup) {
			const subSblm = getGroupFormula({
				items: data.rincian || [],
				currentIndex: index,
				startDataRow: dataStartRow,
				colLetter: COLS.jumlahMurni.letter,
				formulaType
			});
			const subSsdh = getGroupFormula({
				items: data.rincian || [],
				currentIndex: index,
				startDataRow: dataStartRow,
				colLetter: COLS.jumlah.letter,
				formulaType
			});
			formulaSblm = { formula: subSblm };
			formulaSsdh = { formula: subSsdh, result: rowResults[index] ?? 0 };
		} else {
			formulaSsdh = {
				formula: `=${COLS.volume.letter}${currentRow}*${COLS.harga.letter}${currentRow}`,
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
			ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.hargaMurni.number);
			ws.mergeCellsWithoutStyle(row.number, COLS.volume.number, row.number, COLS.harga.number);
			ws.getCell(row.number, COLS.jumlahMurni.number).value = formulaSblm;
			if (item.group <= 3 || item.group === 10) {
				const suffix = item.group === 10 ? 'total' : item.kode;
				row.getCell(COLS.jumlahMurni.letter).name = sanitizeCellName({
					isSblm: true,
					idx: 'P',
					suffix
				});
				row.getCell(COLS.jumlah.letter).name = sanitizeCellName({ idx: 'P', suffix });
			}
		} else {
			ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode3.number);
			ws.getCell(row.number, COLS.uraian.number).value = item.uraian;

			ws.getCell(row.number, COLS.volumeMurni.number).value = isMurni
				? item.koefisien
				: item.koefisienMurni;
			ws.getCell(row.number, COLS.satuanMurni.number).value = isMurni ? item.satuan : item.satuanMurni;
			ws.getCell(row.number, COLS.hargaMurni.number).value = isMurni ? item.nilai : item.nilaiMurni;
			ws.getCell(row.number, COLS.jumlahMurni.number).value = isMurni
				? item.totalHarga
				: item.totalHargaMurni;

			ws.getCell(row.number, COLS.volume.number).value = item.volume || 0;
			ws.getCell(row.number, COLS.satuan.number).value = item.satuan || '-';
			ws.getCell(row.number, COLS.harga.number).value = item.nilai || 0;
		}

		ws.getCell(row.number, COLS.jumlah.number).value = formulaSsdh;
		ws.getCell(row.number, COLS.selisih.number).value = {
			formula: `=${COLS.jumlah.letter}${currentRow}-${COLS.jumlahMurni.letter}${currentRow}`
		};

		const isFirstRow = index === 0;
		const isLastRow = index === totalRincian - 1;
		applyRowBorder({
			row,
			bold: isHeaderGroup,
			isFirstRow,
			isLastRow,
			wrap: [COLS.uraian.number, COLS.volumeMurni.number, COLS.satuanMurni.number, COLS.satuan.number]
		});

		if (!isHeaderGroup) {
			setHorizontal(ws.getCell(row.number, COLS.volumeMurni.number), 'center');
			setHorizontal(ws.getCell(row.number, COLS.satuanMurni.number), 'center');
			const cellHrgM = ws.getCell(row.number, COLS.hargaMurni.number);
			cellHrgM.numFmt = CURRENCY_FORMAT;
			setHorizontal(cellHrgM, 'right');

			setHorizontal(ws.getCell(row.number, COLS.volume.number), 'center');
			setHorizontal(ws.getCell(row.number, COLS.satuan.number), 'center');
			const cellHrg = ws.getCell(row.number, COLS.harga.number);
			cellHrg.numFmt = CURRENCY_FORMAT;
			setHorizontal(cellHrg, 'right');
		}

		[COLS.jumlahMurni.number, COLS.jumlah.number, COLS.selisih.number].forEach((c) => {
			const cell = ws.getCell(row.number, c);
			cell.numFmt = CURRENCY_FORMAT;
			setHorizontal(cell, 'right');
		});

		addJumlahConditionalFormatting(ws, ws.getCell(row.number, COLS.jumlah.number));
	});
};

export const generateSheetRkaPendapatanPerubahan = async ({
	workbook,
	dataPendapatan,
	excelFormulaType,
	isMurni
}: {
	workbook: Workbook;
	dataPendapatan: LapRkaPendapatan;
	excelFormulaType: 'sum' | 'subtotal';
	isMurni: boolean;
}) => {
	const worksheet = workbook.addWorksheet('Pendapatan');

	renderFormulirHeader({
		cols: COLS,
		lastCol: COLS.selisih.number,
		rightCol: COLS.harga.number,
		title: 'PENDAPATAN SKPD',
		ws: worksheet
	});
	renderOrganisasi(worksheet, dataPendapatan);

	const { headerStartRow, headerEndRow } = renderHeaderTable(worksheet);
	const dataStartRow = headerEndRow + 1;

	renderBodyTable({ ws: worksheet, data: dataPendapatan, dataStartRow, isMurni, excelFormulaType });
	renderTtdKepala(worksheet, { start: COLS.volume.number, last: COLS.selisih.number });
	renderPembahasanAndTapd({
		ws: worksheet,
		tapdCount: dataPendapatan.anggotaTapd?.length || COUNT_TAPD,
		cols: {
			nama: COLS.kode2.number,
			nip: COLS.jumlahMurni.number,
			jabatan: COLS.satuan.number,
			ttd: COLS.jumlah.number,
			last: COLS.selisih.number
		}
	});
	adjustMergedRowHeights(worksheet);
	setPageSetup({
		headerStartRow,
		headerEndRow,
		worksheet,
		orientation: 'landscape',
		footerText: `Pendapatan SKPD - ${dataPendapatan.rkaSkpd?.kodeSkpd || ''} - ${dataPendapatan.rkaSkpd?.namaSkpd || ''}`
	});
};
