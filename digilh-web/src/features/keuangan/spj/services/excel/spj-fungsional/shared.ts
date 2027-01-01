import type { Worksheet } from 'exceljs';

import { FONT } from '@/features/perencanaan/rka-laporan/services/excel/helpers';
import type { LaporanSpjItem } from '../../../types';
import type { SpjFlatRow } from '../../../types/excel';
import { getPreviousMonthRef } from '../helpers';

export const COLS = {
	kode1: {
		key: 'kd_1',
		width: 2.57,
		letter: 'A',
		number: 1,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode2: {
		key: 'kd_2',
		width: 3.57,
		letter: 'B',
		number: 2,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode3: {
		key: 'kd_3',
		width: 3.57,
		letter: 'C',
		number: 3,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode4: {
		key: 'kd_4',
		width: 3.57,
		letter: 'D',
		number: 4,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode5: {
		key: 'kd_5',
		width: 3.57,
		letter: 'E',
		number: 5,
		style: { font: FONT },
		outlineLevel: 1
	},
	kode6: {
		key: 'kd_6',
		width: 5.57,
		letter: 'F',
		number: 6,
		style: { font: FONT },
		outlineLevel: 1
	},
	uraian: { key: 'uraian', width: 40.71, letter: 'G', number: 7, style: { font: FONT } },
	anggaran: { key: 'anggaran', width: 11.71, letter: 'H', number: 8, style: { font: FONT } },
	lsGajiSblm: {
		key: 'lsGajiSblm',
		width: 11.71,
		letter: 'I',
		number: 9,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsGajiIni: {
		key: 'lsGajiIni',
		width: 11.71,
		letter: 'J',
		number: 10,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsGajiSd: {
		key: 'lsGajiSd',
		width: 11.71,
		letter: 'K',
		number: 11,
		style: { font: FONT },
		outlineLevel: 1
	},
	lsBarangSblm: {
		key: 'lsBarangSblm',
		width: 11.71,
		letter: 'L',
		number: 12,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsBarangIni: {
		key: 'lsBarangIni',
		width: 11.71,
		letter: 'M',
		number: 13,
		style: { font: FONT },
		outlineLevel: 2
	},
	lsBarangSd: {
		key: 'lsBarangSd',
		width: 11.71,
		letter: 'N',
		number: 14,
		style: { font: FONT },
		outlineLevel: 1
	},
	upGuTuSblm: {
		key: 'upGuTuSblm',
		width: 11.71,
		letter: 'O',
		number: 15,
		style: { font: FONT },
		outlineLevel: 2
	},
	upGuTuIni: {
		key: 'upGuTuIni',
		width: 11.71,
		letter: 'P',
		number: 16,
		style: { font: FONT },
		outlineLevel: 2
	},
	upGuTuSd: {
		key: 'upGuTuSd',
		width: 11.71,
		letter: 'Q',
		number: 17,
		style: { font: FONT },
		outlineLevel: 1
	},
	jumlahSpj: { key: 'jumlahSpj', width: 11.71, letter: 'R', number: 18, style: { font: FONT } },
	sisaPagu: { key: 'sisaPagu', width: 11.71, letter: 'S', number: 19, style: { font: FONT } }
};

export const CURRENCY_FORMAT = '#,##0;[Red](#,##0);"-"';

export const fillSpjMoths = ({
	ws,
	rIdx,
	item,
	bulanIdx,
	calculateSisa = false
}: {
	ws: Worksheet;
	rIdx: number;
	item: SpjFlatRow | LaporanSpjItem;
	bulanIdx: number;
	calculateSisa?: boolean;
}) => {
	ws.getCell(rIdx, COLS.lsGajiIni.number).value = item.lsGaji[bulanIdx] || 0;
	ws.getCell(rIdx, COLS.lsBarangIni.number).value = item.lsLain[bulanIdx] || 0;
	ws.getCell(rIdx, COLS.upGuTuIni.number).value = item.upGuTu[bulanIdx] || 0;

	if (bulanIdx === 0) {
		ws.getCell(rIdx, COLS.lsGajiSblm.number).value = 0;
		ws.getCell(rIdx, COLS.lsBarangSblm.number).value = 0;
		ws.getCell(rIdx, COLS.upGuTuSblm.number).value = 0;
	} else {
		ws.getCell(rIdx, COLS.lsGajiSblm.number).value = {
			formula: getPreviousMonthRef(bulanIdx, COLS.lsGajiSd.letter, rIdx)
		};
		ws.getCell(rIdx, COLS.lsBarangSblm.number).value = {
			formula: getPreviousMonthRef(bulanIdx, COLS.lsBarangSd.letter, rIdx)
		};
		ws.getCell(rIdx, COLS.upGuTuSblm.number).value = {
			formula: getPreviousMonthRef(bulanIdx, COLS.upGuTuSd.letter, rIdx)
		};
	}

	// Kalkulasi Horizontal
	ws.getCell(rIdx, COLS.lsGajiSd.number).value = {
		formula: `=${COLS.lsGajiSblm.letter}${rIdx}+${COLS.lsGajiIni.letter}${rIdx}`
	};
	ws.getCell(rIdx, COLS.lsBarangSd.number).value = {
		formula: `=${COLS.lsBarangSblm.letter}${rIdx}+${COLS.lsBarangIni.letter}${rIdx}`
	};
	ws.getCell(rIdx, COLS.upGuTuSd.number).value = {
		formula: `=${COLS.upGuTuSblm.letter}${rIdx}+${COLS.upGuTuIni.letter}${rIdx}`
	};

	// Total & Sisa
	ws.getCell(rIdx, COLS.jumlahSpj.number).value = {
		formula: `=${COLS.lsGajiSd.letter}${rIdx}+${COLS.lsBarangSd.letter}${rIdx}+${COLS.upGuTuSd.letter}${rIdx}`
	};

	ws.getCell(rIdx, COLS.sisaPagu.number).value = calculateSisa
		? { formula: `=${COLS.anggaran.letter}${rIdx}-${COLS.jumlahSpj.letter}${rIdx}` }
		: 0;
};
