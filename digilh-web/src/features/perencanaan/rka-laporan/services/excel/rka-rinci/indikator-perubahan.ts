import type { Worksheet } from 'exceljs';

import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import type { LapRkaSubGiatItem } from '../../../types';
import { CURRENCY_FORMAT, fillArray } from '../helpers';
import { RKA_RINCI_PERUBAHAN_COLS as COLS } from './columns';

export const renderIndikatorPerubahan = ({
	ws,
	subKegiatan,
	numSubGiat,
	isMurni
}: {
	ws: Worksheet;
	subKegiatan: LapRkaSubGiatItem;
	numSubGiat: number;
	isMurni: boolean;
}) => {
	const headerRow = ws.addRow(['Indikator dan Tolak Ukur Kinerja Kegiatan']);

	ws.mergeCellsWithoutStyle(
		headerRow.number,
		COLS.kode1.number,
		headerRow.number,
		COLS.selisih.number
	);
	applyRowBorder({ row: headerRow, isTitle: true });

	const h1 = ws.addRow([]);
	ws.getCell(h1.number, COLS.kode1.number).value = 'Indikator';
	ws.getCell(h1.number, COLS.uraian.number).value = 'Sebelum';
	ws.getCell(h1.number, COLS.volume.number).value = 'Sesudah';
	ws.mergeCellsWithoutStyle(h1.number, COLS.uraian.number, h1.number, COLS.volume.number - 1);
	ws.mergeCellsWithoutStyle(h1.number, COLS.volume.number, h1.number, COLS.selisih.number);
	const h2 = ws.addRow([]);
	ws.getCell(h2.number, COLS.uraian.number).value = 'Tolok Ukur Kinerja';
	ws.getCell(h2.number, COLS.jumlahMurni.number).value = 'Target Kinerja';
	ws.getCell(h2.number, COLS.volume.number).value = 'Tolok Ukur Kinerja';
	ws.getCell(h2.number, COLS.selisih.number).value = 'Target Kinerja';

	ws.mergeCellsWithoutStyle(h1.number, COLS.kode1.number, h2.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(h2.number, COLS.uraian.number, h2.number, COLS.jumlahMurni.number - 1);
	ws.mergeCellsWithoutStyle(h2.number, COLS.volume.number, h2.number, COLS.selisih.number - 1);
	[h1, h2].forEach((row, ir) => {
		const isFirstRow = ir === 0;
		const isLastRow = ir === 1;
		applyRowBorder({ row, isTitle: true, isFirstRow, isLastRow });
	});

	// Capaian
	const cap = subKegiatan.capaian ?? [];
	const capM = isMurni ? cap : (subKegiatan.capaianMurni ?? []);
	const arrCap = Array.from({ length: Math.max(cap.length, capM.length, 1) }, (_, i) =>
		fillArray(15, {
			[COLS.kode1.number]: i === 0 ? 'Capaian Program' : undefined,
			[COLS.uraian.number]: capM?.[i]?.tolakUkur,
			[COLS.jumlahMurni.number]: capM?.[i]?.targetTeks,
			[COLS.volume.number]: cap?.[i]?.tolakUkur,
			[COLS.selisih.number]: cap?.[i]?.targetTeks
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
		ws.mergeCellsWithoutStyle(
			rCap.number,
			COLS.uraian.number,
			rCap.number,
			COLS.jumlahMurni.number - 1
		);
		ws.mergeCellsWithoutStyle(rCap.number, COLS.volume.number, rCap.number, COLS.selisih.number - 1);
	});
	// Masukkan
	const arrMas = fillArray(15, {
		[COLS.kode1.number]: 'Masukkan',
		[COLS.uraian.number]: 'Dana yang dibutuhkan',
		[COLS.jumlahMurni.number]: {
			formula: `=${sanitizeCellName({ idx: numSubGiat, isSblm: true, suffix: 'jmlBlSub' })}`
		},
		[COLS.volume.number]: 'Dana yang dibutuhkan',
		[COLS.selisih.number]: {
			formula: `=${sanitizeCellName({ idx: numSubGiat, suffix: 'jmlBlSub' })}`
		}
	});
	const rMas = ws.addRow(arrMas);
	ws.mergeCellsWithoutStyle(rMas.number, COLS.kode1.number, rMas.number, COLS.kode3.number);
	ws.mergeCellsWithoutStyle(
		rMas.number,
		COLS.uraian.number,
		rMas.number,
		COLS.jumlahMurni.number - 1
	);
	rMas.getCell(COLS.jumlahMurni.number).numFmt = CURRENCY_FORMAT;
	rMas.getCell(COLS.selisih.number).numFmt = CURRENCY_FORMAT;
	ws.mergeCellsWithoutStyle(rMas.number, COLS.volume.number, rMas.number, COLS.selisih.number - 1);

	// Keluaran
	const out = subKegiatan.output ?? [];
	const outM = isMurni ? out : (subKegiatan.outputMurni ?? []);
	const arrOut = Array.from({ length: Math.max(out.length, outM.length, 1) }, (_, i) =>
		fillArray(15, {
			[COLS.kode1.number]: i === 0 ? 'Keluaran' : undefined,
			[COLS.uraian.number]: outM?.[i]?.tolakUkur,
			[COLS.jumlahMurni.number]: outM?.[i]?.targetTeks,
			[COLS.volume.number]: out?.[i]?.tolakUkur,
			[COLS.selisih.number]: out?.[i]?.targetTeks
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
		ws.mergeCellsWithoutStyle(
			rOut.number,
			COLS.uraian.number,
			rOut.number,
			COLS.jumlahMurni.number - 1
		);
		ws.mergeCellsWithoutStyle(rOut.number, COLS.volume.number, rOut.number, COLS.selisih.number - 1);
	});
	// Hasil Kegiatan
	// const has = subKegiatan.outputGiat;
	const has = subKegiatan.hasil?.length ? subKegiatan.hasil : subKegiatan.outputGiat || [];
	const _hasM = subKegiatan.hasilMurni?.length
		? subKegiatan.hasilMurni
		: subKegiatan.outputGiatMurni || [];
	const hasM = isMurni ? has : _hasM;

	const arrHas = Array.from({ length: Math.max(has.length, hasM.length, 1) }, (_, i) =>
		fillArray(15, {
			[COLS.kode1.number]: i === 0 ? 'Hasil' : undefined,
			[COLS.uraian.number]: hasM?.[i]?.tolakUkur,
			[COLS.jumlahMurni.number]: hasM?.[i]?.targetTeks,
			[COLS.volume.number]: has?.[i]?.tolakUkur,
			[COLS.selisih.number]: has?.[i]?.targetTeks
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
		ws.mergeCellsWithoutStyle(
			rHas.number,
			COLS.uraian.number,
			rHas.number,
			COLS.jumlahMurni.number - 1
		);
		ws.mergeCellsWithoutStyle(rHas.number, COLS.volume.number, rHas.number, COLS.selisih.number - 1);
	});
	[...rCaps, rMas, ...rOuts, ...rHass].forEach((r, i) => {
		setHorizontal(r.getCell(COLS.jumlahMurni.number), 'center');
		setHorizontal(r.getCell(COLS.selisih.number), 'center');

		const isFirstRow = i === 0;
		const isLastRow = i === [...rCaps, rMas, ...rOuts, ...rHass].length - 1;
		applyRowBorder({ row: r, isFirstRow, isLastRow, wrap: [COLS.uraian.number, COLS.volume.number] });
	});
	ws.addRow([]);
};
