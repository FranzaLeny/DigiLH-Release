import type { Workbook } from 'exceljs';

import type { LaporanSpjGroup } from '../../types';
import type { SpjExcelSettings } from '../../types/excel';
import { BULAN_NAMES, setPageSetup } from './helpers';
import { convertToFlatRows } from './spj-fungsional/data';
import {
	addRowSumAmount,
	renderBodyTable,
	renderBottomSummary,
	renderHeaderTable,
	renderTitles,
	subTitle
} from './spj-fungsional/sections';
import { COLS } from './spj-fungsional/shared';

export const generateSheetSpjFungsional = async (
	workbook: Workbook,
	data: LaporanSpjGroup,
	tahun: number,
	settings?: SpjExcelSettings
) => {
	// 1. Data Preparation
	// Use bku.002 as the main data source for SPJ Fungsional table (based on UI reference)
	const spjData = data.spj['bku.002'] || [];
	const summaryRows = data.spj['bku.001'] || [];
	const flatData = convertToFlatRows(spjData, 'Jumlah');
	const flatSummaryRows = convertToFlatRows(summaryRows);

	// 2. Generate 12 sheets (one for each month)
	for (let bulanIdx = 0; bulanIdx < 12; bulanIdx++) {
		const sheetName = BULAN_NAMES[bulanIdx];
		const ws = workbook.addWorksheet(sheetName);
		const isSum = settings?.excelFormulaType === 'sum';

		renderTitles({ ws, namaSkpd: data.namaSkpd, bulanIdx, tahun: tahun });

		// Header
		const { headerEnd, headerStart } = renderHeaderTable(ws);

		// Body
		renderBodyTable({
			ws,
			flatData,
			dataStartRow: headerEnd + 1,
			bulanIdx,
			settings,
			summaryRows: flatSummaryRows
		});

		// Bottom Summary
		subTitle(ws, 'Penerimaan :');
		const rTitleSp2d = subTitle(ws, '- SP2D :');
		const lastRowSp2d = renderBottomSummary({ ws, data: data.spj['bku.003'], bulanIdx });
		addRowSumAmount({
			ws,
			rows: [[rTitleSp2d + 1, lastRowSp2d]],
			label: 'JUMLAH PENERIMAAN SP2D BRUTO',
			isSubTotal: !isSum
		});
		subTitle(ws, 'Pengeluaran :');
		subTitle(ws, '- SPJ :');
		renderBottomSummary({ ws, data: data.spj['bku.006'], bulanIdx });

		const rTitlePot = subTitle(ws, '- Potongan :');
		const lastRowPot = renderBottomSummary({
			ws,
			data: data.spj['bku.007'],
			bulanIdx,
			showNumber: true
		});
		addRowSumAmount({
			ws,
			rows: [[rTitlePot + 1, lastRowPot]],
			label: 'Total Potongan',
			isSubTotal: !isSum
		});
		const rTitlePajak = subTitle(ws, '- Pajak :');
		const lastRowPajak = renderBottomSummary({
			ws,
			data: data.spj['bku.008'],
			bulanIdx,
			showNumber: true
		});
		addRowSumAmount({
			ws,
			rows: [[rTitlePajak + 1, lastRowPajak]],
			label: 'Total Pajak',
			isSubTotal: !isSum
		});
		const rTitleSpj = subTitle(ws, '- SPJ (Neto) :');
		renderBottomSummary({ ws, data: data.spj['bku.009'], bulanIdx });
		const lastRowSpj2 = renderBottomSummary({ ws, data: data.spj['bku.010'], bulanIdx });
		addRowSumAmount({
			ws,
			rows: [
				[rTitlePot + 1, lastRowPot],
				[rTitlePajak + 1, lastRowPajak],
				[rTitleSpj + 1, lastRowSpj2]
			],
			label: 'Total Pengeluaran',
			isSubTotal: !isSum
		});
		renderBottomSummary({ ws, data: data.spj['bku.011'], bulanIdx });

		setPageSetup({
			worksheet: ws,
			headerStartRow: headerStart,
			headerEndRow: headerEnd,
			lastColumn: COLS.sisaPagu.number,
			orientation: 'landscape'
		});
		ws.views = [{ state: 'normal', showGridLines: false }];
	}
};
