import type { Worksheet } from 'exceljs';

import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import type { LapRkaSubGiatItem } from '../../../types';
import { CURRENCY_FORMAT, fillArray } from '../helpers';
import { RKA_RINCI_MURNI_COLS as COLS } from './columns';

export const renderIndikatorMurni = (
	ws: Worksheet,
	subKegiatan: LapRkaSubGiatItem,
	numSubGiat: number
) => {
	const headerRow = ws.addRow(['Indikator dan Tolak Ukur Kinerja Kegiatan']);
	ws.mergeCellsWithoutStyle(
		headerRow.number,
		COLS.kode1.number,
		headerRow.number,
		COLS.jumlah.number
	);
	applyRowBorder({ row: headerRow, isTitle: true });

	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Indikator';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Tolok Ukur Kinerja';
	ws.getCell(h1.number, COLS.harga.number).value = 'Target Kinerja';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h1.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h1.number, COLS.satuan.number);
	ws.mergeCellsWithoutStyle(h1.number, COLS.harga.number, h1.number, COLS.jumlah.number);

	applyRowBorder({ row: h1, isTitle: true });

	// Capaian Program
	const cap = subKegiatan.capaian || [];
	const arrCap = Array.from({ length: Math.max(cap.length, 1) }, (_, i) =>
		fillArray(9, {
			[COLS.kode1.number]: i === 0 ? 'Capaian Program' : undefined,
			[COLS.uraian.number]: cap?.[i]?.tolakUkur || '-',
			[COLS.harga.number]: cap?.[i]?.targetTeks || '-'
		})
	);
	const rCaps = ws.addRows(arrCap);
	rCaps.forEach((rCap, i) => {
		if (i === 0) {
			ws.mergeCellsWithoutStyle(
				rCap.number,
				COLS.kode1.number,
				rCap.number + arrCap.length - 1,
				COLS.kode3.number
			);
		}
		ws.mergeCellsWithoutStyle(rCap.number, COLS.uraian.number, rCap.number, COLS.satuan.number);
		ws.mergeCellsWithoutStyle(rCap.number, COLS.harga.number, rCap.number, COLS.jumlah.number);
	});

	// Masukkan
	const arrMas = fillArray(9, {
		[COLS.kode1.number]: 'Masukan',
		[COLS.uraian.number]: 'Dana yang dibutuhkan',
		[COLS.harga.number]: { formula: `=${sanitizeCellName({ idx: numSubGiat, suffix: 'jmlBlSub' })}` }
	});
	const rMas = ws.addRow(arrMas);
	ws.mergeCellsWithoutStyle(rMas.number, COLS.kode1.number, rMas.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(rMas.number, COLS.uraian.number, rMas.number, COLS.satuan.number);
	rMas.getCell(COLS.harga.number).numFmt = CURRENCY_FORMAT;
	ws.mergeCellsWithoutStyle(rMas.number, COLS.harga.number, rMas.number, COLS.jumlah.number);

	// Keluaran
	const out = subKegiatan.output || [];
	const arrOut = Array.from({ length: Math.max(out.length, 1) }, (_, i) =>
		fillArray(9, {
			[COLS.kode1.number]: i === 0 ? 'Keluaran' : undefined,
			[COLS.uraian.number]: out?.[i]?.tolakUkur || '-',
			[COLS.harga.number]: out?.[i]?.targetTeks || '-'
		})
	);
	const rOuts = ws.addRows(arrOut);
	rOuts.forEach((rOut, i) => {
		if (i === 0) {
			ws.mergeCellsWithoutStyle(
				rOut.number,
				COLS.kode1.number,
				rOut.number + arrOut.length - 1,
				COLS.kode3.number
			);
		}
		ws.mergeCellsWithoutStyle(rOut.number, COLS.uraian.number, rOut.number, COLS.satuan.number);
		ws.mergeCellsWithoutStyle(rOut.number, COLS.harga.number, rOut.number, COLS.jumlah.number);
	});

	// Hasil Kegiatan
	const has = subKegiatan.hasil?.length ? subKegiatan.hasil : subKegiatan.outputGiat || [];
	const arrHas = Array.from({ length: Math.max(has.length, 1) }, (_, i) =>
		fillArray(9, {
			[COLS.kode1.number]: i === 0 ? 'Hasil' : undefined,
			[COLS.uraian.number]: has?.[i]?.tolakUkur || '-',
			[COLS.harga.number]: has?.[i]?.targetTeks || '-'
		})
	);
	const rHass = ws.addRows(arrHas);
	rHass.forEach((rHas, i) => {
		if (i === 0) {
			ws.mergeCellsWithoutStyle(
				rHas.number,
				COLS.kode1.number,
				rHas.number + arrHas.length - 1,
				COLS.kode3.number
			);
		}
		ws.mergeCellsWithoutStyle(rHas.number, COLS.uraian.number, rHas.number, COLS.satuan.number);
		ws.mergeCellsWithoutStyle(rHas.number, COLS.harga.number, rHas.number, COLS.jumlah.number);
	});

	const allIndRows = [...rCaps, rMas, ...rOuts, ...rHass];
	allIndRows.forEach((r, i) => {
		setHorizontal(r.getCell(COLS.harga.number), 'center');

		const isFirstRow = i === 0;
		const isLastRow = i === allIndRows.length - 1;
		applyRowBorder({ row: r, isFirstRow, isLastRow, wrap: [COLS.uraian.number, COLS.harga.number] });
	});

	ws.addRow([]);
};
