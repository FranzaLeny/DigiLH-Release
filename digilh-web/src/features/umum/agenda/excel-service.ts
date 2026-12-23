import type { Column } from 'exceljs';

import type { LabPengujianRow } from '@/features/layanan/lab-pengujian/types';
import type { PerjalananDinasRegisterEntry } from '@/features/umum/perjalanan-dinas/types';
import { SIFAT_SURAT } from '@/features/umum/surat-masuk/constants';
import { formatDate, formatRange } from '@/shared/utils/date';
import { applyRowBorder, initWorkbook, saveWorkbook, setHorizontal } from '@/shared/utils/excel';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import type { SuratKeluarAgendaItem, SuratMasukAgendaItem } from './types';

export type ExportAgendaSuratKeluarParams = {
	items: SuratKeluarAgendaItem[];
	namaSkpd?: string;
	tahun: number;
	isSk?: boolean;
};

export type ExportAgendaPerjalananDinasParams = {
	items: PerjalananDinasRegisterEntry[];
	namaSkpd?: string;
	tahun: number;
};

export type ExportAgendaLhuParams = { items: LabPengujianRow[]; tahun: number };

export type ExportAgendaSuratMasukParams = {
	items: SuratMasukAgendaItem[];
	namaSkpd?: string;
	tahun: number;
};

const formatAlamatPenerima = (alamatPenerima: string[]) => {
	if (!alamatPenerima || alamatPenerima.length === 0) return '-';
	if (alamatPenerima.length === 1) return alamatPenerima[0];
	return alamatPenerima.map((item, idx) => `${idx + 1}. ${item}`).join('\n');
};

const createAgendaWorksheet = (params: {
	title: string;
	sheetName: string;
	namaSkpd?: string;
	tahun: number;
	columns: Partial<Column>[];
}) => {
	const { title, sheetName, namaSkpd, tahun, columns } = params;

	const workbook = initWorkbook({
		title: `${title} ${tahun}`,
		category: title,
		keywords: 'agenda, surat, report'
	});

	const worksheet = workbook.addWorksheet(sheetName, {
		pageSetup: {
			paperSize: 9,
			orientation: 'landscape',
			fitToPage: true,
			fitToWidth: 1,
			fitToHeight: 0,
			margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 }
		}
	});

	worksheet.columns = columns;
	const totalCols = columns.length;

	const titleRow = worksheet.addRow([title.toUpperCase()]);
	worksheet.mergeCells(titleRow.number, 1, titleRow.number, totalCols);
	titleRow.font = { bold: true, size: 14 };
	setHorizontal(titleRow.getCell(1), 'center');

	if (namaSkpd) {
		const skpdRow = worksheet.addRow([`SKPD: ${namaSkpd}`]);
		worksheet.mergeCells(skpdRow.number, 1, skpdRow.number, totalCols);
		skpdRow.font = { bold: true, size: 11 };
		setHorizontal(skpdRow.getCell(1), 'center');
	}

	const tahunRow = worksheet.addRow([`Tahun Anggaran: ${tahun}`]);
	worksheet.mergeCells(tahunRow.number, 1, tahunRow.number, totalCols);
	tahunRow.font = { size: 10 };
	setHorizontal(tahunRow.getCell(1), 'center');

	worksheet.addRow([]);

	return { workbook, worksheet, totalCols };
};

export const exportAgendaSuratKeluarToExcel = async (params: ExportAgendaSuratKeluarParams) => {
	const { items, namaSkpd, tahun, isSk = false } = params;
	const title = isSk ? 'Agenda Surat Keputusan' : 'Agenda Surat Keluar';

	const columns: Partial<Column>[] = isSk
		? [
				{ key: 'nomorUrut', width: 12 },
				{ key: 'nomorBerkas', width: 16 },
				{ key: 'tanggal', width: 16 },
				{ key: 'perihal', width: 46 },
				{ key: 'nomorPetunjuk', width: 24 },
				{ key: 'nomor', width: 28 }
			]
		: [
				{ key: 'nomorUrut', width: 12 },
				{ key: 'nomorBerkas', width: 16 },
				{ key: 'alamatPenerima', width: 34 },
				{ key: 'tanggal', width: 16 },
				{ key: 'perihal', width: 40 },
				{ key: 'nomorPetunjuk', width: 24 },
				{ key: 'nomor', width: 28 }
			];

	const { workbook, worksheet, totalCols } = createAgendaWorksheet({
		title,
		sheetName: title,
		namaSkpd: namaSkpd || '-',
		tahun,
		columns
	});

	const headerRow = worksheet.addRow(
		isSk
			? ['Nomor Urut', 'Nomor Berkas', 'Tanggal', 'Tentang / Perihal', 'Nomor Petunjuk', 'Nomor']
			: [
					'Nomor Urut',
					'Nomor Berkas',
					'Alamat Penerima',
					'Tanggal',
					'Perihal',
					'Nomor Petunjuk',
					'Nomor'
				]
	);
	headerRow.height = 24;
	applyRowBorder({ row: headerRow, isHeader: true, maxCol: totalCols, wrap: true });

	items.forEach((item, index) => {
		const rowValues = isSk
			? [
					item.nomorUrut,
					item.nomorBerkas ?? '-',
					formatDate(item.tanggal, 'd MMM yyyy') || item.tanggal,
					item.perihal,
					item.nomorPetunjuk ?? '',
					item.nomor
				]
			: [
					item.nomorUrut,
					item.nomorBerkas ?? '-',
					formatAlamatPenerima(item.alamatPenerima),
					formatDate(item.tanggal, 'd MMM yyyy') || item.tanggal,
					item.perihal,
					item.nomorPetunjuk ?? '',
					item.nomor
				];

		const dataRow = worksheet.addRow(rowValues);
		applyRowBorder({
			row: dataRow,
			isFirstRow: index === 0,
			isLastRow: index === items.length - 1,
			maxCol: totalCols,
			wrap: isSk ? [4, 5, 6] : [3, 5, 6, 7]
		});

		setHorizontal(dataRow.getCell(1), 'center');
		setHorizontal(dataRow.getCell(2), 'center');
		setHorizontal(dataRow.getCell(isSk ? 3 : 4), 'center');
	});

	const safeSkpd = (namaSkpd || 'SKPD').replace(/[^\w\s-]/g, '').trim();
	const prefix = isSk ? 'Agenda-Surat-Keputusan' : 'Agenda-Surat-Keluar';
	await saveWorkbook(workbook, `${prefix}-${safeSkpd}-${tahun}`);
};

export const exportAgendaPerjalananDinasToExcel = async (
	params: ExportAgendaPerjalananDinasParams
) => {
	const { items, namaSkpd, tahun } = params;
	const { workbook, worksheet, totalCols } = createAgendaWorksheet({
		title: 'Agenda Perjalanan Dinas',
		sheetName: 'Agenda Perjalanan Dinas',
		namaSkpd: namaSkpd || '-',
		tahun,
		columns: [
			{ key: 'nomorUrut', width: 10 },
			{ key: 'tanggal', width: 16 },
			{ key: 'nomor', width: 28 },
			{ key: 'pelaksana', width: 34 },
			{ key: 'tujuan', width: 24 },
			{ key: 'maksud', width: 36 },
			{ key: 'pelaksanaan', width: 24 }
		]
	});

	const headerRow = worksheet.addRow([
		'No.',
		'Tanggal',
		'Nomor ST / SPD',
		'Nama Pegawai / Pelaksana',
		'Tujuan',
		'Maksud / Penugasan',
		'Tanggal Pelaksanaan'
	]);
	headerRow.height = 24;
	applyRowBorder({ row: headerRow, isHeader: true, maxCol: totalCols, wrap: true });

	items.forEach((item, index) => {
		const nomorText = [item.nomorSt, item.nomorSpd].filter(Boolean).join('\n') || '-';
		const pelaksanaText =
			item.pelaksana.length > 0
				? item.pelaksana
						.map((p, idx) => `${idx + 1}. ${p.nama}${p.nip ? ` (${p.nip})` : ''}`)
						.join('\n')
				: '-';

		const dataRow = worksheet.addRow([
			item.nomorUrut,
			formatDate(item.tanggalSt || item.tanggalSpd, 'd MMM yyyy') || '-',
			nomorText,
			pelaksanaText,
			item.tujuan,
			item.maksud,
			formatRange({ startDate: item.tanggalBerangkat, endDate: item.tanggalKembali })
		]);

		applyRowBorder({
			row: dataRow,
			isFirstRow: index === 0,
			isLastRow: index === items.length - 1,
			maxCol: totalCols,
			wrap: [3, 4, 5, 6]
		});

		setHorizontal(dataRow.getCell(1), 'center');
		setHorizontal(dataRow.getCell(2), 'center');
		setHorizontal(dataRow.getCell(7), 'center');
	});

	const safeSkpd = (namaSkpd || 'SKPD').replace(/[^\w\s-]/g, '').trim();
	await saveWorkbook(workbook, `Agenda-Perjalanan-Dinas-${safeSkpd}-${tahun}`);
};

export const exportAgendaLhuToExcel = async (params: ExportAgendaLhuParams) => {
	const { items, tahun } = params;
	const { workbook, worksheet, totalCols } = createAgendaWorksheet({
		title: 'Agenda Laporan Hasil Uji (LHU)',
		sheetName: 'Agenda LHU',
		tahun,
		columns: [
			{ key: 'nomorUrut', width: 12 },
			{ key: 'tanggal', width: 16 },
			{ key: 'nomor', width: 28 },
			{ key: 'lokasi', width: 32 },
			{ key: 'jenisContoh', width: 22 },
			{ key: 'tanggalSampling', width: 18 },
			{ key: 'kesimpulan', width: 36 }
		]
	});

	const headerRow = worksheet.addRow([
		'No. Urut',
		'Tanggal',
		'Nomor LHU',
		'Lokasi / Titik Pantau',
		'Jenis Contoh',
		'Tgl. Sampling',
		'Kesimpulan'
	]);
	headerRow.height = 24;
	applyRowBorder({ row: headerRow, isHeader: true, maxCol: totalCols, wrap: true });

	items.forEach((item, index) => {
		const nomorLhu =
			resolveNomorSuratPreview({
				template: item.nomorTemplate,
				penomoranTemplate: item.penomoranTemplate,
				tanggal: item.tanggal,
				sifat: 'R',
				klasifikasiKode: item.klasifikasiKode,
				kode: item.penomoranKode,
				kodeSkpd: item.kodeSkpd,
				noUrut: item.nomorUrut,
				noPlaceholder: 'XXX'
			}) || (item.nomorUrut ? `#${item.nomorUrut}` : '-');
		const lokasiText = item.alamatLokasi
			? `${item.namaLokasi}\n${item.alamatLokasi}`
			: item.namaLokasi;

		const dataRow = worksheet.addRow([
			item.nomorUrut ?? index + 1,
			formatDate(item.tanggal, 'd MMM yyyy') || item.tanggal,
			nomorLhu,
			lokasiText,
			item.jenisContoh,
			formatDate(item.tanggalSampling, 'd MMM yyyy') || item.tanggalSampling,
			item.kesimpulan
		]);

		applyRowBorder({
			row: dataRow,
			isFirstRow: index === 0,
			isLastRow: index === items.length - 1,
			maxCol: totalCols,
			wrap: [3, 4, 7]
		});

		setHorizontal(dataRow.getCell(1), 'center');
		setHorizontal(dataRow.getCell(2), 'center');
		setHorizontal(dataRow.getCell(6), 'center');
	});

	await saveWorkbook(workbook, `Agenda-LHU-${tahun}`);
};

export const exportAgendaSuratMasukToExcel = async (params: ExportAgendaSuratMasukParams) => {
	const { items, namaSkpd, tahun } = params;
	const { workbook, worksheet, totalCols } = createAgendaWorksheet({
		title: 'Agenda Surat Masuk',
		sheetName: 'Agenda Surat Masuk',
		namaSkpd: namaSkpd || '-',
		tahun,
		columns: [
			{ key: 'noUrut', width: 10 },
			{ key: 'noBerkas', width: 14 },
			{ key: 'pengirim', width: 28 },
			{ key: 'tanggalSurat', width: 16 },
			{ key: 'noSurat', width: 24 },
			{ key: 'perihal', width: 38 },
			{ key: 'noPetunjuk', width: 16 },
			{ key: 'noPaket', width: 16 },
			{ key: 'sifat', width: 14 },
			{ key: 'tanggalTerima', width: 16 },
			{ key: 'namaPenerima', width: 26 },
			{ key: 'nipPenerima', width: 22 },
			{ key: 'pangkatPenerima', width: 24 }
		]
	});

	const headerRow = worksheet.addRow([
		'No. Urut',
		'No. Berkas',
		'Pengirim',
		'Tgl. Surat',
		'No. Surat',
		'Perihal',
		'No. Petunjuk',
		'No. Paket',
		'Sifat',
		'Tgl. Terima',
		'Nama Penerima',
		'NIP Penerima',
		'Pangkat Penerima'
	]);
	headerRow.height = 24;
	applyRowBorder({ row: headerRow, isHeader: true, maxCol: totalCols, wrap: true });

	items.forEach((item, index) => {
		const sifatLabel = SIFAT_SURAT.find((s) => s.value === item.sifat)?.label ?? item.sifat;
		const dataRow = worksheet.addRow([
			item.noUrut,
			item.noBerkas || '-',
			item.pengirim,
			formatDate(item.tanggalSurat, 'd MMM yyyy') || item.tanggalSurat,
			item.noSurat,
			item.perihal,
			item.noPetunjuk || '-',
			item.noPaket || '-',
			sifatLabel,
			formatDate(item.tanggalTerima, 'd MMM yyyy') || item.tanggalTerima,
			item.namaPenerima,
			item.nipPenerima || '-',
			item.pangkatPenerima || '-'
		]);

		applyRowBorder({
			row: dataRow,
			isFirstRow: index === 0,
			isLastRow: index === items.length - 1,
			maxCol: totalCols,
			wrap: [3, 5, 6, 11, 13]
		});

		setHorizontal(dataRow.getCell(1), 'center');
		setHorizontal(dataRow.getCell(2), 'center');
		setHorizontal(dataRow.getCell(4), 'center');
		setHorizontal(dataRow.getCell(9), 'center');
		setHorizontal(dataRow.getCell(10), 'center');
	});

	const safeSkpd = (namaSkpd || 'SKPD').replace(/[^\w\s-]/g, '').trim();
	await saveWorkbook(workbook, `Agenda-Surat-Masuk-${safeSkpd}-${tahun}`);
};
