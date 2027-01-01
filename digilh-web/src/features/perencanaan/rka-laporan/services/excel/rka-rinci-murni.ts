import type { Column, Workbook } from 'exceljs';

import type { LapRkaSubGiatItem } from '../../types';
import {
	renderFormulirHeader,
	renderPembahasanAndTapd,
	renderTtdKepala,
	setPageSetup
} from './helpers';
import { RKA_RINCI_MURNI_COLS as COLS } from './rka-rinci/columns';
import { renderIndikatorMurni } from './rka-rinci/indikator-murni';
import { renderRkaRinciInfoSubKegiatan, renderRkaRinciMetadata } from './rka-rinci/metadata';
import { renderBodyTableMurni, renderHeaderTableMurni } from './rka-rinci/table-murni';
import { adjustMergedRowHeights } from './row-height';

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
	renderRkaRinciMetadata(ws, itemGiat, numGiat, COLS.jumlah.number);
	renderIndikatorMurni(ws, itemGiat, numGiat);
	renderRkaRinciInfoSubKegiatan(
		ws,
		itemGiat,
		COLS.jumlah.number,
		numGiat,
		'Rincian Anggaran Belanja Kegiatan Satuan Kerja Perangkat Daerah'
	);

	const { startHeaderRow, endHeaderRow } = renderHeaderTableMurni(ws);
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
