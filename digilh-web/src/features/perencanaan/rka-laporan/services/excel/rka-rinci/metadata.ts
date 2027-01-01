import type { Worksheet } from 'exceljs';

import { formatMonth } from '@/shared/utils/date';
import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import type { LapRkaSubGiatItem } from '../../../types';
import { CURRENCY_FORMAT, fillArray } from '../helpers';
import { RKA_RINCI_MURNI_COLS as COLS } from './columns';

export const renderRkaRinciMetadata = (
	ws: Worksheet,
	subKegiatan: LapRkaSubGiatItem,
	idxSubGiat: number,
	lastCol: number
) => {
	const titleRow = ws.addRow([
		'Rincian Anggaran Belanja Menurut Program, Kegiatan dan Sub Kegiatan'
	]);
	ws.mergeCellsWithoutStyle(titleRow.number, 1, titleRow.number, lastCol);
	applyRowBorder({ row: titleRow, isTitle: true });

	const rowsData = [
		['Urusan Pemerintahan', `${subKegiatan.kodeUrusan || ''} ${subKegiatan.namaUrusan || '-'}`],
		['Bidang Urusan', `${subKegiatan.kodeBidur || ''} ${subKegiatan.namaBidur || '-'}`],
		['Unit Organisasi', `${subKegiatan.kodeSkpd || ''} ${subKegiatan.namaSkpd || '-'}`],
		[
			'Sub Unit Organisasi',
			`${subKegiatan.kodeSubSkpd || subKegiatan.kodeSkpd || ''} ${subKegiatan.namaSubSkpd || subKegiatan.namaSkpd || '-'}`
		],
		['Program', `${subKegiatan.kodeProgram || ''} ${subKegiatan.namaProgram || '-'}`],
		['Kegiatan', `${subKegiatan.kodeGiat || ''} ${subKegiatan.namaGiat || '-'}`],
		['Sub Kegiatan', `${subKegiatan.kodeSubGiat || ''} ${subKegiatan.namaSubGiat || '-'}`],
		['SPM', '-'],
		['Jenis Layanan', '-'],
		['Sumber Pendanaan', subKegiatan.dana?.map((d) => d.nama).join(', ') || '-'],
		['Lokasi', subKegiatan.lokasi?.join(', ') || '-'],
		[
			'Waktu Pelaksanaan',
			subKegiatan.waktuAwal && subKegiatan.waktuAkhir
				? `${formatMonth(subKegiatan.waktuAwal)} s.d ${formatMonth(subKegiatan.waktuAkhir)}`
				: '-'
		],
		['Kelompok Sasaran', subKegiatan.sasaran || '-'],
		[`Alokasi ${subKegiatan.tahun - 1}`, subKegiatan.paguNLalu],
		[
			`Alokasi ${subKegiatan.tahun}`,
			{ formula: `=${sanitizeCellName({ idx: idxSubGiat, suffix: 'jmlBlSub' })}` }
		],
		[`Alokasi ${subKegiatan.tahun + 1}`, subKegiatan.paguNDepan]
	];
	const idxValue: Record<number, string> = {
		9: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'dana' })}`,
		10: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'lokasi' })}`,
		13: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'paguNLalu' })}`,
		14: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'pagu' })}`,
		15: `${sanitizeCellName({ idx: idxSubGiat, suffix: 'paguNDepan' })}`
	};
	rowsData.forEach(([label, val], idx) => {
		const r = ws.addRow([label, '', ':', val]);
		ws.mergeCellsWithoutStyle(r.number, 1, r.number, COLS.kode2.number);
		ws.mergeCellsWithoutStyle(r.number, COLS.uraian.number, r.number, lastCol);
		applyRowBorder({
			row: r,
			isFirstRow: idx === 0,
			isLastRow: idx === rowsData.length - 1,
			wrap: [COLS.uraian.number]
		});
		const cellVal = r.getCell(COLS.uraian.number);
		cellVal.numFmt = idx >= 13 ? CURRENCY_FORMAT : '@';
		setHorizontal(cellVal, 'left');

		const cellName = idxValue[idx];
		if (cellName) {
			cellVal.name = cellName;
		}
	});

	ws.addRow([]);
};

export const renderRkaRinciInfoSubKegiatan = (
	ws: Worksheet,
	subKegiatan: LapRkaSubGiatItem,
	lastCol: number,
	numSubGiat: number,
	headerTitle: string
) => {
	const h = ws.addRow([headerTitle]);
	ws.mergeCellsWithoutStyle(h.number, 1, h.number, lastCol);
	applyRowBorder({ row: h, isTitle: true });
	const rekapSheet = {
		text: 'Sheet Rekap Belanja',
		hyperlink: `#${sanitizeCellName({ idx: numSubGiat, suffix: 'rekap' })}`,
		tooltip: 'Klik untuk menuju Sheet Rekap Belanja'
	};
	const rSub = fillArray(lastCol + 2, {
		[COLS.kode1.number]: 'Sub Kegiatan',
		[COLS.kode3.number]: ':',
		4: `${subKegiatan.kodeSubGiat} ${subKegiatan.namaSubGiat}`,
		[lastCol + 2]: rekapSheet
	});
	const rDana = fillArray(lastCol, {
		[COLS.kode1.number]: 'Sumber Pendanaan',
		[COLS.kode3.number]: ':',
		4: subKegiatan.dana?.map((d) => d.nama).join(', ') || '-'
	});
	const rLok = fillArray(lastCol, {
		[COLS.kode1.number]: 'Lokasi',
		[COLS.kode3.number]: ':',
		4: subKegiatan.lokasi?.join(', ') || '-'
	});
	const rWaktu = fillArray(lastCol, {
		[COLS.kode1.number]: 'Waktu Pelaksanaan',
		[COLS.kode3.number]: ':',
		4:
			subKegiatan.waktuAwal && subKegiatan.waktuAkhir
				? `${formatMonth(subKegiatan.waktuAwal)} s.d ${formatMonth(subKegiatan.waktuAkhir)}`
				: '-'
	});
	const rOut = fillArray(lastCol, {
		[COLS.kode1.number]: 'Keluaran Sub Kegiatan',
		[COLS.kode3.number]: ':',
		4: subKegiatan.output?.map((t) => t.tolakUkur).join(', ') || '-'
	});
	const rKet = fillArray(lastCol, {
		[COLS.kode1.number]: 'Keterangan',
		[COLS.kode3.number]: ':',
		4: subKegiatan.tag?.map((t) => t.tag).join(', ') || '-'
	});

	const infoRows = [rSub, rDana, rLok, rWaktu, rOut, rKet];

	infoRows.forEach((val, i) => {
		const r = ws.addRow(val);
		ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.kode2.number);
		ws.mergeCellsWithoutStyle(r.number, 4, r.number, lastCol);
		const isFirstRow = i === 0;
		const isLastRow = i === infoRows.length - 1;
		applyRowBorder({ row: r, isFirstRow, isLastRow, wrap: [4], maxCol: lastCol });
	});
	ws.getCell(h.number + 1, 4).name = sanitizeCellName({ idx: numSubGiat, suffix: 'rinciSub' });
	ws.addRow([]);
};
