import type { Column, Workbook } from 'exceljs';

import type { LapRkaSubGiatItem } from '../../types';
import {
	renderFormulirHeader,
	renderPembahasanAndTapd,
	renderTtdKepala,
	setPageSetup
} from './helpers';
import { RKA_RINCI_PERUBAHAN_COLS as COLS } from './rka-rinci/columns';
import { renderIndikatorPerubahan } from './rka-rinci/indikator-perubahan';
import { renderRkaRinciInfoSubKegiatan, renderRkaRinciMetadata } from './rka-rinci/metadata';
import { renderBodyTablePerubahan, renderHeaderTablePerubahan } from './rka-rinci/table-perubahan';
import { adjustMergedRowHeights } from './row-height';

type GenerateSheetRkaRinciPerubahanParams = {
	itemGiat: LapRkaSubGiatItem;
	numSubGiat: number;
	workbook: Workbook;
	excelFormulaType: 'sum' | 'subtotal';
	tapdCount: number;
	isMurni: boolean;
	isDummy?: boolean;
};

export const generateSheetRkaRinciPerubahan = async (
	params: GenerateSheetRkaRinciPerubahanParams
) => {
	const { itemGiat, numSubGiat, workbook, excelFormulaType, tapdCount, isMurni, isDummy } = params;
	const rawSheetName = `${numSubGiat}_${itemGiat.kodeSubGiat || ''}_${itemGiat.namaSubGiat || ''}`;
	const safeSheetName = rawSheetName.replace(/[<>:"/\\|?*[\]]/g, '_').substring(0, 31);
	const ws = workbook.addWorksheet(safeSheetName || `SubGiat_${numSubGiat}`, {
		properties: isDummy ? { tabColor: { argb: 'FF000000' } } : undefined
	});

	ws.columns = Object.values(COLS) as Partial<Column>[];

	// 1. Formulir Header
	renderFormulirHeader({
		cols: COLS,
		lastCol: COLS.selisih.number,
		rightCol: COLS.pajak.number,
		ws
	});

	// 2. Metadata Table (15 Kolom)
	renderRkaRinciMetadata(ws, itemGiat, numSubGiat, COLS.selisih.number);
	renderIndikatorPerubahan({ ws, subKegiatan: itemGiat, numSubGiat, isMurni });
	renderRkaRinciInfoSubKegiatan(
		ws,
		itemGiat,
		COLS.selisih.number,
		numSubGiat,
		'Rincian Anggaran Belanja Kegiatan\nSatuan Kerja Perangkat Daerah'
	);

	// 3. Headers Table
	const { startHeaderRow, endHeaderRow } = renderHeaderTablePerubahan(ws);

	// 4. Data Table Columns
	const startDataRow = endHeaderRow + 1;

	renderBodyTablePerubahan({
		numSubGiat,
		rincian: itemGiat.rincian,
		startDataRow,
		ws,
		excelFormulaType,
		isMurni
	});
	// 5. TTD Block
	renderTtdKepala(ws, { start: COLS.volume.number, last: COLS.selisih.number });

	// 6. Pembahasan & TAPD Table (15 Kolom)
	const lastRow = renderPembahasanAndTapd({
		ws,
		tapdCount,
		cols: {
			nama: COLS.kode2.number,
			nip: COLS.hargaMurni.number,
			jabatan: COLS.satuan.number,
			ttd: COLS.jumlah.number,
			last: COLS.selisih.number
		}
	});
	adjustMergedRowHeights(ws);
	setPageSetup({
		headerStartRow: startHeaderRow,
		headerEndRow: endHeaderRow,
		worksheet: ws,
		orientation: 'landscape',
		lastColumn: COLS.selisih.number,
		footerText: `${itemGiat?.kodeSubGiat || ''} - ${itemGiat?.namaSubGiat || ''}`
	});

	return lastRow;
};
