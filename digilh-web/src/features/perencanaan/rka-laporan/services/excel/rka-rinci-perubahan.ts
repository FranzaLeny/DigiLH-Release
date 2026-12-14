import type { Column, Workbook, Worksheet } from 'exceljs';

import { formatMonth } from '@/shared/utils/date';
import { applyRowBorder, sanitizeCellName, setHorizontal } from '@/shared/utils/excel';
import type { LapRkaSubGiatItem, LapRkaSubGiatRinciItem } from '../../types';
import {
	addJumlahConditionalFormatting,
	buildRinciChildrenMap,
	CURRENCY_FORMAT,
	computeRinciJumlahResults,
	FONT,
	fillArray,
	getGroupFormula,
	renderFormulirHeader,
	renderPembahasanAndTapd,
	renderTtdKepala,
	setPageSetup
} from './helpers';
import { adjustMergedRowHeights } from './row-height';

const COLS = {
	kode1: { key: 'kd_1', width: 3.77, letter: 'A', number: 1, style: { font: FONT } },
	kode2: { key: 'kd_2', width: 13.77, letter: 'B', number: 2, style: { font: FONT } },
	kode3: { key: 'kd_3', width: 1.77, letter: 'C', number: 3, style: { font: FONT } },
	uraian: { key: 'uraian', width: 25.77, letter: 'D', number: 4, style: { font: FONT } },
	volumeMurni: { key: 'vol_m', width: 9.77, letter: 'E', number: 5, style: { font: FONT } },
	satuanMurni: { key: 'sat_m', width: 9.77, letter: 'F', number: 6, style: { font: FONT } },
	hargaMurni: { key: 'hrg_m', width: 9.77, letter: 'G', number: 7, style: { font: FONT } },
	pajakMurni: { key: 'ppn_m', width: 4.77, letter: 'H', number: 8, style: { font: FONT } },
	jumlahMurni: { key: 'jml_m', width: 11.77, letter: 'I', number: 9, style: { font: FONT } },
	volume: { key: 'vol', width: 9.77, letter: 'J', number: 10, style: { font: FONT } },
	satuan: { key: 'sat', width: 9.77, letter: 'K', number: 11, style: { font: FONT } },
	harga: { key: 'hrg', width: 9.77, letter: 'L', number: 12, style: { font: FONT } },
	pajak: { key: 'ppn', width: 4.77, letter: 'M', number: 13, style: { font: FONT } },
	jumlah: { key: 'jml', width: 11.77, letter: 'N', number: 14, style: { font: FONT } },
	selisih: { key: 'selisih', width: 11.77, letter: 'O', number: 15, style: { font: FONT } }
};

const renderMetadata = (ws: Worksheet, subKegiatan: LapRkaSubGiatItem, idxSubGiat: number) => {
	const titleRow = ws.addRow([
		'Rincian Anggaran Belanja Menurut Program, Kegiatan dan Sub Kegiatan'
	]);

	ws.mergeCellsWithoutStyle(
		titleRow.number,
		COLS.kode1.number,
		titleRow.number,
		COLS.selisih.number
	);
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
		ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.kode2.number);
		ws.mergeCellsWithoutStyle(r.number, COLS.uraian.number, r.number, COLS.selisih.number);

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

const renderIndikator = ({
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

const renderInfoSubKegiatan = (
	ws: Worksheet,
	subKegiatan: LapRkaSubGiatItem,
	totalCols: number,
	numSubGiat: number
) => {
	const h = ws.addRow(['Rincian Anggaran Belanja Kegiatan\nSatuan Kerja Perangkat Daerah']);
	ws.mergeCellsWithoutStyle(h.number, 1, h.number, totalCols);
	applyRowBorder({ row: h, isTitle: true });
	const rekapSheet = {
		text: 'Sheet Rekap Belanja',
		hyperlink: `#${sanitizeCellName({ idx: numSubGiat, suffix: 'rekap' })}`,
		tooltip: 'Klik untuk menuju Sheet Rekap Belanja'
	};
	const rSub = fillArray(COLS.selisih.number + 2, {
		[COLS.kode1.number]: 'Sub Kegiatan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: `${subKegiatan.kodeSubGiat} ${subKegiatan.namaSubGiat}`,
		[COLS.selisih.number + 2]: rekapSheet
	});
	const rDana = fillArray(COLS.selisih.number, {
		[COLS.kode1.number]: 'Sumber Pendanaan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.dana?.map((d) => d.nama).join(', ') || '-'
	});
	const rLok = fillArray(COLS.selisih.number, {
		[COLS.kode1.number]: 'Lokasi',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.lokasi?.join(', ') || '-'
	});
	const rWaktu = fillArray(COLS.selisih.number, {
		[COLS.kode1.number]: 'Waktu Pelaksanaan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]:
			subKegiatan.waktuAwal && subKegiatan.waktuAkhir
				? `${formatMonth(subKegiatan.waktuAwal)} s.d ${formatMonth(subKegiatan.waktuAkhir)}`
				: '-'
	});
	const rOut = fillArray(COLS.selisih.number, {
		[COLS.kode1.number]: 'Keluaran Sub Kegiatan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.output?.map((t) => t.tolakUkur).join(', ') || '-'
	});
	const rKet = fillArray(COLS.selisih.number, {
		[COLS.kode1.number]: 'Keterangan',
		[COLS.kode3.number]: ':',
		[COLS.uraian.number]: subKegiatan.tag?.map((t) => t.tag).join(', ') || '-'
	});

	const infoRows = [rSub, rDana, rLok, rWaktu, rOut, rKet];

	infoRows.forEach((val, i) => {
		const r = ws.addRow(val);
		ws.mergeCellsWithoutStyle(r.number, COLS.kode1.number, r.number, COLS.kode2.number);
		ws.mergeCellsWithoutStyle(r.number, COLS.uraian.number, r.number, COLS.selisih.number);
		const isFirstRow = i === 0;
		const isLastRow = i === infoRows.length - 1;
		applyRowBorder({
			row: r,
			isFirstRow,
			isLastRow,
			wrap: [COLS.uraian.number],
			maxCol: COLS.selisih.number
		});
	});
	ws.getCell(h.number + 1, COLS.uraian.number).name = sanitizeCellName({
		idx: numSubGiat,
		suffix: 'rinciSub'
	});
	ws.addRow([]);
};

const renderHeaderTable = (ws: Worksheet) => {
	const headerRow1 = ws.addRow([]);
	ws.getCell(headerRow1.number, COLS.kode1.number).value = 'Kode Rekening';
	ws.getCell(headerRow1.number, COLS.uraian.number).value = 'Uraian';
	ws.getCell(headerRow1.number, COLS.volumeMurni.number).value = 'Rincian Perhitungan';
	ws.getCell(headerRow1.number, COLS.selisih.number).value = 'Bertambah\n(Berkurang)';

	const headerRow2 = ws.addRow([]);
	ws.getCell(headerRow2.number, COLS.volumeMurni.number).value = 'Sebelum';
	ws.getCell(headerRow2.number, COLS.volume.number).value = 'Sesudah';

	const headerRow3 = ws.addRow([]);
	ws.getCell(headerRow3.number, COLS.volumeMurni.number).value = 'Koefisien';
	ws.getCell(headerRow3.number, COLS.satuanMurni.number).value = 'Satuan';
	ws.getCell(headerRow3.number, COLS.hargaMurni.number).value = 'Harga';
	ws.getCell(headerRow3.number, COLS.pajakMurni.number).value = 'PPN';
	ws.getCell(headerRow3.number, COLS.jumlahMurni.number).value = 'Jumlah\n(Rp)';
	ws.getCell(headerRow3.number, COLS.volume.number).value = 'Koefisien';
	ws.getCell(headerRow3.number, COLS.satuan.number).value = 'Satuan';
	ws.getCell(headerRow3.number, COLS.harga.number).value = 'Harga';
	ws.getCell(headerRow3.number, COLS.pajak.number).value = 'PPN';
	ws.getCell(headerRow3.number, COLS.jumlah.number).value = 'Jumlah\n(Rp)';

	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.kode1.number,
		headerRow3.number,
		COLS.kode3.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.uraian.number,
		headerRow3.number,
		COLS.uraian.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.volumeMurni.number,
		headerRow1.number,
		COLS.jumlahMurni.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.volume.number,
		headerRow1.number,
		COLS.jumlah.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow1.number,
		COLS.selisih.number,
		headerRow3.number,
		COLS.selisih.number
	);

	ws.mergeCellsWithoutStyle(
		headerRow2.number,
		COLS.volumeMurni.number,
		headerRow2.number,
		COLS.jumlahMurni.number
	);
	ws.mergeCellsWithoutStyle(
		headerRow2.number,
		COLS.volume.number,
		headerRow2.number,
		COLS.jumlah.number
	);
	[headerRow1, headerRow2, headerRow3].forEach((row, i) => {
		const isFirstRow = i === 0;
		const isLastRow = i === [headerRow1, headerRow2, headerRow3].length - 1;
		applyRowBorder({
			row,
			isHeader: true,
			isFirstRow,
			isLastRow,
			wrap: [COLS.selisih.number, COLS.jumlahMurni.number, COLS.jumlah.number]
		});
	});
	return { startHeaderRow: headerRow1.number, endHeaderRow: headerRow3.number };
};

type RenderBodyTableParams = {
	ws: Worksheet;
	rincian: LapRkaSubGiatRinciItem[];
	numSubGiat: number;
	startDataRow: number;
	excelFormulaType: 'sum' | 'subtotal';
	isMurni: boolean;
};

export const renderBodyTable = async (params: RenderBodyTableParams) => {
	const { ws, rincian, numSubGiat, startDataRow, excelFormulaType, isMurni } = params;

	const childrenMap = buildRinciChildrenMap(rincian, startDataRow);
	const { rowResults, rootHeaders } = computeRinciJumlahResults({
		rincian,
		startDataRow,
		excelFormulaType,
		childrenMap
	});

	const buildSumFormula = (col: string, rowIdx: number, currentIndex: number): string => {
		if (excelFormulaType === 'subtotal') {
			return getGroupFormula({
				items: rincian || [],
				currentIndex,
				startDataRow,
				colLetter: col,
				formulaType: 'subtotal'
			});
		}
		const children = childrenMap.get(rowIdx);
		if (!children || children.length === 0) return '0';
		const parts = children.map((cr) => `${col}${cr}`);
		return `SUM(${parts.join(',')})`;
	};

	rincian?.forEach((item, index) => {
		const currentRow = startDataRow + index;
		const isHeaderGroup = item.group <= 8 || item.group === 10;
		let uraianText = item.uraian;
		if (item.group === 7) {
			uraianText = `[ # ] ${item.uraian}${item.namaDana ? `\nSumber Dana : ${item.namaDana}` : ''}`;
		} else if (item.group === 8) {
			uraianText = `[ - ] ${item.uraian}`;
		} else if (item.spek) {
			uraianText = `${item.uraian}\nSpesifikasi : ${item.spek}`;
		}

		const row = ws.addRow([]);
		ws.mergeCellsWithoutStyle(row.number, COLS.kode1.number, row.number, COLS.kode3.number);

		if (isHeaderGroup && item.group <= 6) {
			row.getCell(COLS.kode1.number).value = item.kode || '';
		}

		row.getCell(COLS.uraian.number).value = uraianText;
		if (!isHeaderGroup) {
			const volMurni = isMurni ? item.koefisien : item.koefisienMurni;
			const hrgMurni = isMurni ? item.hargaSatuan : item.hargaSatuanMurni;
			const jmlMurni = isMurni ? item.totalHarga : item.totalHargaMurni;
			const ppnMurni = isMurni ? item.pajak : item.pajakMurni;
			const satMurni = isMurni ? item.satuan : item.satuanMurni;

			row.getCell(COLS.volumeMurni.number).value = volMurni;
			row.getCell(COLS.satuanMurni.number).value = satMurni;
			row.getCell(COLS.hargaMurni.number).value = hrgMurni;
			row.getCell(COLS.pajakMurni.number).value = (ppnMurni || 0) / 100;
			row.getCell(COLS.jumlahMurni.number).value = jmlMurni;
			const volFormula = item.volume?.length ? `=${item.volume?.join('*') || 0}` : '=0';
			const hrgNum =
				typeof item.hargaSatuan === 'number'
					? item.hargaSatuan
					: parseFloat(String(item.hargaSatuan)) || 0;
			const ppn = item.pajak || 0;
			row.getCell(COLS.volume.number).value = { formula: volFormula };
			row.getCell(COLS.satuan.number).value = item.satuan;
			row.getCell(COLS.harga.number).value = hrgNum;
			row.getCell(COLS.pajak.number).value = ppn / 100;
			row.getCell(COLS.jumlah.number).value = {
				formula: `=(${COLS.harga.letter}${currentRow}*${COLS.volume.letter}${currentRow})+((${COLS.volume.letter}${currentRow}*${COLS.harga.letter}${currentRow})*${COLS.pajak.letter}${currentRow})`,
				result: rowResults.get(currentRow) ?? 0
			};
			row.getCell(COLS.selisih.number).value = {
				formula: `=${COLS.jumlah.letter}${currentRow}-${COLS.jumlahMurni.letter}${currentRow}`
			};
		} else {
			ws.mergeCellsWithoutStyle(row.number, COLS.uraian.number, row.number, COLS.pajakMurni.number);
			ws.mergeCellsWithoutStyle(row.number, COLS.volume.number, row.number, COLS.pajak.number);

			row.getCell(COLS.jumlahMurni.number).value = {
				formula: buildSumFormula(COLS.jumlahMurni.letter, currentRow, index)
			};
			row.getCell(COLS.jumlah.number).value = {
				formula: buildSumFormula(COLS.jumlah.letter, currentRow, index),
				result: rowResults.get(currentRow) ?? 0
			};
			row.getCell(COLS.selisih.number).value = {
				formula: `=${COLS.jumlah.letter}${currentRow}-${COLS.jumlahMurni.letter}${currentRow}`
			};
		}
		const isFirstRow = index === 0;
		const isLastRow = index === rincian.length - 1;
		applyRowBorder({
			row,
			bold: isHeaderGroup,
			isFirstRow,
			isLastRow,
			wrap: [COLS.satuanMurni.number, COLS.satuan.number, COLS.uraian.number]
		});

		[
			COLS.kode1.number,
			COLS.uraian.number,
			COLS.volumeMurni.number,
			COLS.satuanMurni.number,
			COLS.satuan.number
		].forEach((c) => {
			ws.getCell(row.number, c).numFmt = '@';
		});

		const pajakCell = ws.getCell(row.number, COLS.pajak.number);
		pajakCell.numFmt = '0.00%';
		setHorizontal(pajakCell, 'right');

		const pajakMurniCell = ws.getCell(row.number, COLS.pajakMurni.number);
		pajakMurniCell.numFmt = '0.00%';
		setHorizontal(pajakMurniCell, 'right');

		const volumeCell = ws.getCell(row.number, COLS.volume.number);
		volumeCell.numFmt = '#,##0.##';
		setHorizontal(volumeCell, 'right');

		[
			COLS.hargaMurni.number,
			COLS.harga.number,
			COLS.jumlahMurni.number,
			COLS.jumlah.number,
			COLS.selisih.number
		].forEach((cell) => {
			const c = ws.getCell(row.number, cell);
			c.numFmt = CURRENCY_FORMAT;
			setHorizontal(c, 'right');
		});

		if (item.group === 10) {
			const sumI =
				rootHeaders.length > 0
					? `SUM(${rootHeaders.map((r) => `${COLS.jumlahMurni.letter}${r}`).join(',')})`
					: '0';
			const sumN =
				rootHeaders.length > 0
					? `SUM(${rootHeaders.map((r) => `${COLS.jumlah.letter}${r}`).join(',')})`
					: '0';
			row.getCell(COLS.jumlahMurni.number).value = { formula: sumI };
			row.getCell(COLS.jumlah.number).value = {
				formula: sumN,
				result: rowResults.get(currentRow) ?? 0
			};
		}

		addJumlahConditionalFormatting(ws, row.getCell(COLS.jumlah.number));

		if (item.group <= 3 || item.group === 10) {
			const suffix = item.group === 10 ? 'jmlBlSub' : item.kode;
			row.getCell(COLS.jumlahMurni.letter).name = sanitizeCellName({
				isSblm: true,
				idx: numSubGiat,
				suffix
			});
			row.getCell(COLS.jumlah.letter).name = sanitizeCellName({ idx: numSubGiat, suffix });
		}
	});
	return ws.addRow([]).number;
};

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
	renderMetadata(ws, itemGiat, numSubGiat);
	renderIndikator({ ws, subKegiatan: itemGiat, numSubGiat, isMurni });
	renderInfoSubKegiatan(ws, itemGiat, COLS.selisih.number, numSubGiat);

	// 3. Headers Table
	const { startHeaderRow, endHeaderRow } = renderHeaderTable(ws);

	// 4. Data Table Columns
	const startDataRow = endHeaderRow + 1;

	renderBodyTable({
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
