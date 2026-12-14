import { tz } from '@date-fns/tz';
import { format } from 'date-fns';
import ExcelJS from 'exceljs';
import saveAs from 'file-saver';

import type { KopSurat, TextStyle } from '@/features/umum/kop-surat/types';
import { APP_LOGO_URL } from '@/shared/config/app-config';
import {
	formatDate,
	formatLongDate,
	isValidDate,
	type ValueDateOrString
} from '@/shared/utils/date';
import { numberToColumn } from '@/shared/utils/excel';
import { formatNip } from '@/shared/utils/nip';
import { INITIAL_DEFAULT_VALUES } from '../kop-surat/constants';
import type { PresensiReportSettings } from './providers/report-settings-provider';
import { getHariLiburMapped, getJadwalKerjaListShared } from './service';
import type { PresensiReportBulanan, PresensiReportHarian } from './types';

// PengaturanItemWithJadwal telah didefinisikan di service.ts

// Helper untuk mengubah gambar dari URL/Path menjadi Base64
const getBase64ImageFromUrl = async (imageUrl: string): Promise<string> => {
	const res = await fetch(imageUrl);
	const blob = await res.blob();
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => resolve(reader.result as string);
		reader.onerror = reject;
		reader.readAsDataURL(blob);
	});
};

const getImageDimensions = (base64: string): Promise<{ width: number; height: number }> => {
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => {
			resolve({ width: img.width, height: img.height });
		};
		img.onerror = () => {
			resolve({ width: 80, height: 90 });
		};
		img.src = base64;
	});
};

const getWitaTimeFraction = (dateVal: ValueDateOrString): number | null => {
	if (!isValidDate(dateVal)) return null;
	const parsed = new Date(dateVal);
	const timeStr = format(parsed, 'HH:mm:ss', { in: tz('Asia/Makassar') });
	const [h, m, s] = timeStr.split(':').map(Number);
	return (h + m / 60 + s / 3600) / 24;
};

type DrawSignaturesParams = {
	worksheet: ExcelJS.Worksheet;
	startRow: number;
	totalCols: number;
	settings: PresensiReportSettings;
};

const drawSignatures = ({ worksheet, startRow, totalCols, settings }: DrawSignaturesParams) => {
	if (!settings?.showTtd) return startRow;

	const colLeftStart = 1;
	const colLeftEnd = Math.floor(totalCols / 2);
	const colRightStart = colLeftEnd + 1;
	const colRightEnd = totalCols;

	const row1 = startRow + 1;
	const row2 = row1 + 1;
	const rowSpacer = row2 + 4; // 4 rows space for physical signature
	const row3 = rowSpacer + 1;
	const row4 = row3 + 1;

	// Left: "Mengetahui,"
	worksheet.mergeCells(row1, colLeftStart, row1, colLeftEnd);
	const cellLeft1 = worksheet.getCell(row1, colLeftStart);
	cellLeft1.value = 'Mengetahui,';
	cellLeft1.alignment = { horizontal: 'center', vertical: 'middle' };
	cellLeft1.font = { name: 'Arial', size: 9 };

	worksheet.mergeCells(row2, colLeftStart, row2, colLeftEnd);
	const cellLeft2 = worksheet.getCell(row2, colLeftStart);
	cellLeft2.value = settings.jabatanKepala || '';
	cellLeft2.alignment = { horizontal: 'center', vertical: 'middle' };
	cellLeft2.font = { name: 'Arial', size: 9, bold: true };

	// Right: "Lewoleba, 21 Juli 2026"
	worksheet.mergeCells(row1, colRightStart, row1, colRightEnd);
	const cellRight1 = worksheet.getCell(row1, colRightStart);
	const tglTtd = settings.tanggalTtd ? formatLongDate(settings.tanggalTtd) : '';
	cellRight1.value = `${settings.lokasiTtd || 'Lewoleba'}, ${tglTtd}`;
	cellRight1.alignment = { horizontal: 'center', vertical: 'middle' };
	cellRight1.font = { name: 'Arial', size: 9 };

	worksheet.mergeCells(row2, colRightStart, row2, colRightEnd);
	const cellRight2 = worksheet.getCell(row2, colRightStart);
	cellRight2.value = settings.jabatanPembuat || '';
	cellRight2.alignment = { horizontal: 'center', vertical: 'middle' };
	cellRight2.font = { name: 'Arial', size: 9, bold: true };

	// Left: Nama Kepala & NIP
	worksheet.mergeCells(row3, colLeftStart, row3, colLeftEnd);
	const cellLeft3 = worksheet.getCell(row3, colLeftStart);
	cellLeft3.value = settings.namaKepala || '........................................';
	cellLeft3.alignment = { horizontal: 'center', vertical: 'middle' };
	cellLeft3.font = { name: 'Arial', size: 9, bold: true, underline: true };

	worksheet.mergeCells(row4, colLeftStart, row4, colLeftEnd);
	const cellLeft4 = worksheet.getCell(row4, colLeftStart);
	cellLeft4.value = settings.nipKepala
		? `${formatNip(settings.nipKepala, 'NIP')}`
		: 'NIP ........................................';
	cellLeft4.alignment = { horizontal: 'center', vertical: 'middle' };
	cellLeft4.font = { name: 'Arial', size: 9 };

	// Right: Nama Pembuat & NIP
	worksheet.mergeCells(row3, colRightStart, row3, colRightEnd);
	const cellRight3 = worksheet.getCell(row3, colRightStart);
	cellRight3.value = settings.namaPembuat || '........................................';
	cellRight3.alignment = { horizontal: 'center', vertical: 'middle' };
	cellRight3.font = { name: 'Arial', size: 9, bold: true, underline: true };

	worksheet.mergeCells(row4, colRightStart, row4, colRightEnd);
	const cellRight4 = worksheet.getCell(row4, colRightStart);
	cellRight4.value = settings.nipPembuat
		? `${formatNip(settings.nipPembuat, 'NIP')}`
		: 'NIP ........................................';
	cellRight4.alignment = { horizontal: 'center', vertical: 'middle' };
	cellRight4.font = { name: 'Arial', size: 9 };

	return row4;
};

type SetPageSetupParams = {
	worksheet: ExcelJS.Worksheet;
	headerStartRow: number;
	headerEndRow?: number;
	printArea?: string;
	orientation?: 'portrait' | 'landscape';
};

const setPageSetup = (params: SetPageSetupParams) => {
	const { worksheet, headerStartRow, headerEndRow, printArea, orientation } = params;
	const _headerEndRow = headerEndRow || headerStartRow;
	worksheet.views = [{ state: 'normal', showGridLines: false, showRowColHeaders: false }];
	worksheet.pageSetup = {
		fitToWidth: 1,
		fitToPage: true,
		fitToHeight: 0,
		orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
		showGridLines: false,
		paperSize: 9,
		margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.2, footer: 0.2 },
		printTitlesRow: `${headerStartRow}:${_headerEndRow}`,
		printArea: printArea
	};
	return worksheet;
};

type MapToExcelFontParams = {
	style: TextStyle | null | undefined;
	defaultSize?: number;
	defaultBold?: boolean;
};

// Helper untuk memetakan TextStyle database ke ExcelJS Font secara type-safe
const mapToExcelFont = ({
	style,
	defaultSize = 10,
	defaultBold = false
}: MapToExcelFontParams): Partial<ExcelJS.Font> => {
	if (!style) {
		return { name: 'Arial', size: defaultSize, bold: defaultBold };
	}
	return {
		name: style.fontFamily || 'Arial',
		size: style.fontSize || defaultSize,
		bold: style.fontWeight === 'bold' || defaultBold,
		italic: style.fontStyle === 'italic'
	};
};

// Helper untuk menggambar Kop Surat
type DrawKopSuratParams = {
	worksheet: ExcelJS.Worksheet;
	workbook: ExcelJS.Workbook;
	kopSurat: KopSurat | null | undefined;
	totalCols: number;
};

const drawKopSurat = async (params: DrawKopSuratParams): Promise<number> => {
	const { worksheet, workbook, kopSurat, totalCols } = params;
	let currentRow = 1;
	const logoUrl = kopSurat?.topLogo1 || APP_LOGO_URL;
	let targetHeight = 10;
	const startColCode = 'A';
	const endColCode = worksheet.getColumn(totalCols).letter;

	// 2. Baris Teks Kop
	const activeTextRows = kopSurat
		? [
				{ text: kopSurat.topBaris1, style: kopSurat.topBaris1Style },
				{ text: kopSurat.topBaris2, style: kopSurat.topBaris2Style },
				{ text: kopSurat.topBaris3, style: kopSurat.topBaris3Style },
				{ text: kopSurat.topBaris4, style: kopSurat.topBaris4Style },
				{ text: kopSurat.topBaris5, style: kopSurat.topBaris5Style }
			]
		: [
				{ text: INITIAL_DEFAULT_VALUES.topBaris1, style: INITIAL_DEFAULT_VALUES.topBaris1Style },
				{ text: INITIAL_DEFAULT_VALUES.topBaris2, style: INITIAL_DEFAULT_VALUES.topBaris2Style },
				{ text: INITIAL_DEFAULT_VALUES.topBaris3, style: INITIAL_DEFAULT_VALUES.topBaris3Style },
				{ text: INITIAL_DEFAULT_VALUES.topBaris4, style: INITIAL_DEFAULT_VALUES.topBaris4Style },
				{ text: INITIAL_DEFAULT_VALUES.topBaris5, style: INITIAL_DEFAULT_VALUES.topBaris5Style }
			];

	activeTextRows.forEach((rowInfo, index) => {
		const rowIdx = index + 1;
		if (rowInfo.text) {
			worksheet.mergeCells(`${startColCode}${rowIdx}:${endColCode}${rowIdx}`);
			const cell = worksheet.getCell(`${startColCode}${rowIdx}`);
			cell.value = rowInfo.text;
			cell.font = mapToExcelFont({ style: rowInfo.style, defaultSize: 10, defaultBold: index < 2 });
			cell.alignment = {
				horizontal: rowInfo.style?.textAlign || 'center',
				vertical: 'middle',
				wrapText: true
			};
			worksheet.getRow(rowIdx).height = (rowInfo.style?.fontSize || 12) + 2;
			targetHeight += worksheet.getRow(rowIdx).height;
			currentRow = rowIdx;
		}
	});
	const topPemisah = kopSurat ? kopSurat.topPemisah : INITIAL_DEFAULT_VALUES.topPemisah;
	if (topPemisah) {
		// currentRow++;
		for (let i = 1; i <= totalCols; i++) {
			worksheet.getCell(currentRow, i).border = { bottom: { style: 'double' } };
		}
		// worksheet.getRow(currentRow).height = 10;
	}

	try {
		const logoBase64 = await getBase64ImageFromUrl(logoUrl);
		const imageId = workbook.addImage({ base64: logoBase64, extension: 'png' });

		let targetWidth = 70;

		try {
			const dims = await getImageDimensions(logoBase64);
			const aspect = dims.width / dims.height;
			targetWidth = targetHeight * aspect;
		} catch (e) {
			// biome-ignore lint/suspicious/noConsole: ignore warning
			console.warn('Gagal membaca dimensi logo, menggunakan fallback:', e);
		}

		worksheet.addImage(imageId, {
			tl: { col: 0.5, row: 0.5 },
			ext: { width: targetWidth, height: targetHeight },
			editAs: 'oneCell'
		});
	} catch (error) {
		// biome-ignore lint/suspicious/noConsole: ignore warning
		console.warn('Gagal memuat logo kop surat:', error);
	}
	return currentRow;
};

// formatDayRangesExcel telah didefinisikan di service.ts

// getJadwalKerjaList telah diekstrak ke service.ts sebagai getJadwalKerjaListShared

// ----------------------------------------------------
// A. EKSPOR LAPORAN HARIAN (DAFTAR HADIR)
// ----------------------------------------------------
export type ExportHarianConfig = {
	data: PresensiReportHarian;
	tanggalStr: string;
	jenisPegawaiLabel: string;
	kopSurat?: KopSurat | null;
	activeTabValue: string;
	settings: PresensiReportSettings;
};

export const exportPresensiHarianToExcel = async ({
	data,
	// tanggalStr,
	jenisPegawaiLabel,
	kopSurat,
	activeTabValue,
	settings
}: ExportHarianConfig) => {
	const workbook = new ExcelJS.Workbook();
	const sheeName = formatDate(data.tanggal, 'yyyy-MM-dd');
	const worksheet = workbook.addWorksheet(sheeName);
	worksheet.views = [{ showGridLines: true }];
	const totalCols = 11;
	// 1. Atur Lebar Kolom Di Awal
	worksheet.columns = [
		{ key: 'no', width: 6 },
		{ key: 'nama', width: 30.77 },
		{ key: 'jabatan', width: 25.77 },
		{ key: 'pangkat_gol', width: 20 },
		{ key: 'masuk', width: 6.77 },
		{ key: 'ist_mulai', width: 6.77 },
		{ key: 'ist_selesai', width: 6.77 },
		{ key: 'pulang', width: 6.77 },
		{ key: 'kerja', width: 6.77 },
		{ key: 'selisih', width: 6.77 },
		{ key: 'ttd', width: 11.77 }
	];

	// 2. Gambar Kop Surat
	const endKopRow = await drawKopSurat({ worksheet, workbook, kopSurat, totalCols });

	// 3. Sub-Judul Laporan
	const titleRow1 = endKopRow + 2;
	worksheet.mergeCells(titleRow1, 1, titleRow1, totalCols);
	const cellTitle = worksheet.getCell(titleRow1, 1);
	cellTitle.value = `DAFTAR HADIR ${jenisPegawaiLabel.toUpperCase()}`;
	cellTitle.font = { name: 'Arial', size: 11, bold: true };
	cellTitle.alignment = { horizontal: 'center', vertical: 'middle' };
	// console.log({ rowNum: cellTitle.fullAddress.row });

	const titleRow2 = cellTitle.fullAddress.row + 1;
	worksheet.mergeCells(titleRow2, 1, titleRow2, totalCols);
	const cellSub = worksheet.getCell(titleRow2, 1);
	cellSub.value = formatDate(data.tanggal, "'Hari' EEEE, 'Tanggal' dd MMMM yyyy");
	cellSub.font = { name: 'Arial', size: 10, bold: true };
	cellSub.alignment = { horizontal: 'center', vertical: 'middle' };

	worksheet.getRow(titleRow1).height = 20;
	worksheet.getRow(titleRow2).height = 18;

	// 4. Header Tabel (Rowspan 3 & Colspan)
	const headerStartRow = cellSub.fullAddress.row + 2;

	// Merge No. (A)
	worksheet.mergeCells(headerStartRow, 1, headerStartRow + 2, 1);
	worksheet.getCell(headerStartRow, 1).value = 'No.';

	// Merge Nama Pegawai (NIP) (B)
	worksheet.mergeCells(headerStartRow, 2, headerStartRow + 2, 2);
	worksheet.getCell(headerStartRow, 2).value = 'Nama Pegawai (NIP)';

	// Merge Jabatan (C)
	worksheet.mergeCells(headerStartRow, 3, headerStartRow + 2, 3);
	worksheet.getCell(headerStartRow, 3).value = 'Jabatan';

	// Merge Pangkat/Gol (D)
	worksheet.mergeCells(headerStartRow, 4, headerStartRow + 2, 4);
	worksheet.getCell(headerStartRow, 4).value = 'Pangkat/Gol';

	// Merge Waktu Presensi (E-H)
	worksheet.mergeCells(headerStartRow, 5, headerStartRow, 8);
	worksheet.getCell(headerStartRow, 5).value = 'Waktu Presensi (WITA)';

	// Merge Jam Masuk (E)
	worksheet.mergeCells(headerStartRow + 1, 5, headerStartRow + 2, 5);
	worksheet.getCell(headerStartRow + 1, 5).value = 'Masuk';

	// Merge Istirahat (F-G)
	worksheet.mergeCells(headerStartRow + 1, 6, headerStartRow + 1, 7);
	worksheet.getCell(headerStartRow + 1, 6).value = 'Istirahat';
	worksheet.getCell(headerStartRow + 2, 6).value = 'Mulai';
	worksheet.getCell(headerStartRow + 2, 7).value = 'Selesai';

	// Merge Jam Pulang (H)
	worksheet.mergeCells(headerStartRow + 1, 8, headerStartRow + 2, 8);
	worksheet.getCell(headerStartRow + 1, 8).value = 'Pulang';

	// Merge Jumlah Jam (I-J)
	worksheet.mergeCells(headerStartRow, 9, headerStartRow + 1, 10);
	worksheet.getCell(headerStartRow, 9).value = 'Jumlah Jam';
	worksheet.getCell(headerStartRow + 2, 9).value = 'Kerja';
	worksheet.getCell(headerStartRow + 2, 10).value = 'Selisih';

	// Merge Tanda Tangan (K)
	worksheet.mergeCells(headerStartRow, 11, headerStartRow + 2, 11);
	worksheet.getCell(headerStartRow, 11).value = 'Tanda Tangan';

	// Format Header
	for (let r = headerStartRow; r <= headerStartRow + 2; r++) {
		const row = worksheet.getRow(r);
		for (let c = 1; c <= totalCols; c++) {
			const cell = row.getCell(c);
			cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FFFFFF' } };
			cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '2E7D32' } }; // Hijau DLH
			cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
			cell.border = {
				top: { style: 'thin' },
				bottom: { style: 'thin' },
				left: { style: 'thin' },
				right: { style: 'thin' }
			};
		}
	}

	// 5. Baris Data Harian
	let currentDataRow = headerStartRow + 3;
	const filteredPegawai =
		data?.presensiPegawai?.filter((p) => p.jenisPegawai === activeTabValue) || [];

	filteredPegawai.forEach((item, index) => {
		const row = worksheet.getRow(currentDataRow);

		row.getCell(1).value = index + 1;
		row.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };

		row.getCell(2).value = `${item.nama}\n${formatNip(item.nip, 'NIP')}`;
		row.getCell(2).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

		row.getCell(3).value = item.jabatan || '-';
		row.getCell(3).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

		const pangkatGol = [item.pangkat, item.golongan].filter(Boolean).join(', ') || '-';
		row.getCell(4).value = pangkatGol;
		row.getCell(4).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

		const log = item.presensiLog;
		const statusHari = log?.status?.statusHari;
		const statusPegawai = log?.status?.statusPegawai;
		const keterangan = log?.status?.keterangan;

		let ketHarian = '';
		switch (statusPegawai) {
			case 'alpa':
				ketHarian = 'Tanpa Berita';
				break;
			case 'libur':
				ketHarian = 'Libur';
				break;
			case 'sakit':
				ketHarian = 'Sakit';
				break;
			case 'cuti':
				ketHarian = 'Cuti';
				break;
			case 'tugas':
				ketHarian = 'Tugas';
				break;
			case 'belum_presensi':
				ketHarian = '';
				break;
			default:
				ketHarian = '';
				break;
		}

		if (ketHarian !== '') {
			if (statusHari === 'hari_libur' && keterangan) {
				ketHarian += ` (${keterangan})`;
			}
			worksheet.mergeCells(currentDataRow, 5, currentDataRow, 8);
			const cellStatus = worksheet.getCell(currentDataRow, 5);
			cellStatus.value = ketHarian;
			cellStatus.alignment = { horizontal: 'center', vertical: 'middle' };
			cellStatus.font = { name: 'Arial', size: 9, bold: true };
			if (statusPegawai === 'alpa') {
				cellStatus.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCDD2' } };
			}
		} else {
			const setTimeCell = (cell: ExcelJS.Cell, dateVal: ValueDateOrString) => {
				const frac = getWitaTimeFraction(dateVal);
				if (frac !== null) {
					cell.value = frac;
					cell.numFmt = 'hh:mm';
				} else {
					cell.value = '-';
				}
				cell.alignment = { horizontal: 'center', vertical: 'middle' };
			};

			setTimeCell(row.getCell(5), log?.masuk?.waktu);
			setTimeCell(row.getCell(6), log?.mulaiIstirahat?.waktu);
			setTimeCell(row.getCell(7), log?.selesaiIstirahat?.waktu);
			setTimeCell(row.getCell(8), log?.pulang?.waktu);
		}

		const jamKerjaEfektifVal = log?.jamKerjaEfektif || 0;
		const diff =
			typeof log?.jamKerja === 'number' && typeof log?.jamKerjaEfektif === 'number'
				? log.jamKerja - log.jamKerjaEfektif
				: null;

		row.getCell(9).value = {
			formula: `=IF(AND(ISNUMBER(E${currentDataRow}), ISNUMBER(H${currentDataRow})), ROUND((H${currentDataRow}-E${currentDataRow}-IF(AND(ISNUMBER(F${currentDataRow}), ISNUMBER(G${currentDataRow})), G${currentDataRow}-F${currentDataRow}, 0))*24, 2), "-")`,
			result: typeof log?.jamKerja === 'number' ? Number(log.jamKerja.toFixed(2)) : '-'
		};
		row.getCell(9).alignment = { horizontal: 'center', vertical: 'middle' };

		row.getCell(10).value = {
			formula: `=IF(ISNUMBER(I${currentDataRow}), ROUND(I${currentDataRow}-${jamKerjaEfektifVal.toFixed(2)}, 2), "-")`,
			result: diff !== null ? Number(diff.toFixed(2)) : '-'
		};
		if (diff !== null && diff < 0) {
			row.getCell(10).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCDD2' } };
		}
		row.getCell(10).alignment = { horizontal: 'center', vertical: 'middle' };

		// Tanda Tangan
		row.getCell(11).value = '.........';
		row.getCell(11).alignment = {
			horizontal: index % 2 === 0 ? 'left' : 'right',
			vertical: 'middle'
		};
		for (let c = 1; c <= totalCols; c++) {
			worksheet.getCell(currentDataRow, c).border = {
				top: { style: 'thin' },
				bottom: { style: 'thin' },
				left: { style: 'thin' },
				right: { style: 'thin' }
			};
			worksheet.getCell(currentDataRow, c).font = { name: 'Arial', size: 9 };
		}
		currentDataRow++;
	});

	// autofitColumns(worksheet, headerStartRow + 3, currentDataRow - 1);
	const lastRow = drawSignatures({ worksheet, startRow: currentDataRow, totalCols, settings });
	const printArea = `A1:${numberToColumn(totalCols)}${lastRow + 2}`;
	setPageSetup({
		worksheet,
		headerStartRow,
		headerEndRow: headerStartRow + 2,
		printArea,
		orientation: 'landscape'
	});

	const buffer = await workbook.xlsx.writeBuffer();
	const fileName = `Laporan_Harian_Presensi_${sheeName.replace(/\s+/g, '_')}_${data?.skpd?.singkatan}`;
	saveAs(
		new Blob([buffer]),
		`${fileName
			.replace(/[^\w\s]|(?!\S)\s+/g, '_')
			?.trim()
			?.substring(0, 150)}.xlsx`
	);
};

// ----------------------------------------------------
// B. EKSPOR LAPORAN BULANAN (REKAP MATRIKS)
// ----------------------------------------------------
export type ExportBulananConfig = {
	data: PresensiReportBulanan;
	periode: string;
	jenisPegawaiLabel: string;
	kopSurat?: KopSurat | null;
	activeTabValue: string;
	settings: PresensiReportSettings;
};

export const exportPresensiBulananToExcel = async ({
	data,
	periode,
	jenisPegawaiLabel,
	kopSurat,
	activeTabValue,
	settings
}: ExportBulananConfig) => {
	const workbook = new ExcelJS.Workbook();
	const worksheet = workbook.addWorksheet('Laporan Bulanan');
	worksheet.views = [{ showGridLines: true }];

	const filteredPegawai =
		data?.presensiPegawai?.filter((p) => p.jenisPegawai === activeTabValue) || [];
	const dates = filteredPegawai.length > 0 ? Object.keys(filteredPegawai[0].presensiLogs || {}) : [];
	const totalCols = 2 + dates.length + 5 + 3; // No + Nama + Tanggal (1-31) + Rekap H/C/S/T/TB (5) + Jam Kerja (3)

	// 1. Atur Lebar Kolom Di Awal
	const customCols = [
		{ width: 6 }, // No
		{ width: 28 } // Nama & NIP
	];
	dates.forEach(() => customCols.push({ width: 4 })); // Tanggal (1-31)
	for (let i = 0; i < 5; i++) customCols.push({ width: 5 }); // Rekap H/C/S/T/TB
	customCols.push({ width: 10 }); // Efektif
	customCols.push({ width: 10 }); // Jam
	customCols.push({ width: 10 }); // Selisih
	worksheet.columns = customCols;

	// 2. Gambar Kop Surat
	const endKopRow = await drawKopSurat({ worksheet, workbook, kopSurat, totalCols });
	const headerStartRow = endKopRow + 5;

	const isDateHoliday = (dateStr: string) => {
		if (!data?.pengaturan) return false;
		const inHariLibur = data.pengaturan.hariLibur?.some((hl) => hl.tanggal === dateStr);
		if (inHariLibur) return true;

		if (data.pengaturan.jadwalHarian && data.pengaturan.jadwalHarian.length > 0) {
			const parts = dateStr.split('-');
			if (parts.length === 3) {
				const year = Number.parseInt(parts[0], 10);
				const month = Number.parseInt(parts[1], 10);
				const day = Number.parseInt(parts[2], 10);
				const dayOfWeek = new Date(year, month - 1, day).getDay();

				const jadwal = data.pengaturan.jadwalHarian.find((j) => j.hari === dayOfWeek);
				if (jadwal) {
					return jadwal.isLibur === 1 || (typeof jadwal.isLibur === 'boolean' && jadwal.isLibur);
				}
			}
		}
		return false;
	};

	// 3. Sub-Judul Laporan
	const titleRow1 = endKopRow + 2;
	worksheet.mergeCells(titleRow1, 1, titleRow1, totalCols);
	const cellTitle = worksheet.getCell(titleRow1, 1);
	cellTitle.value = `REKAPITULASI DAFTAR HADIR ${jenisPegawaiLabel.toUpperCase()}`;
	cellTitle.font = { name: 'Arial', size: 11, bold: true };
	cellTitle.alignment = { horizontal: 'center', vertical: 'middle' };

	const titleRow2 = endKopRow + 3;
	worksheet.mergeCells(titleRow2, 1, titleRow2, totalCols);
	const cellSub = worksheet.getCell(titleRow2, 1);
	cellSub.value = periode.toUpperCase();
	cellSub.font = { name: 'Arial', size: 10, bold: true };
	cellSub.alignment = { horizontal: 'center', vertical: 'middle' };

	worksheet.getRow(titleRow1).height = 20;
	worksheet.getRow(titleRow2).height = 18;

	// 4. Header Tabel (Rowspan 2 & Colspan)

	worksheet.mergeCells(headerStartRow, 1, headerStartRow + 1, 1);
	worksheet.getCell(headerStartRow, 1).value = 'No.';

	worksheet.mergeCells(headerStartRow, 2, headerStartRow + 1, 2);
	worksheet.getCell(headerStartRow, 2).value = 'Nama Pegawai (NIP)';

	const dateColEnd = 2 + dates.length;
	if (dates.length > 0) {
		worksheet.mergeCells(headerStartRow, 3, headerStartRow, dateColEnd);
		worksheet.getCell(headerStartRow, 3).value = 'Tanggal';
		dates.forEach((dateStr, idx) => {
			const colIdx = 3 + idx;
			const dayNum = dateStr.split('-')[2];
			worksheet.getCell(headerStartRow + 1, colIdx).value = Number(dayNum);
		});
	}

	const jumlahColStart = dateColEnd + 1;
	const jumlahColEnd = dateColEnd + 5;
	worksheet.mergeCells(headerStartRow, jumlahColStart, headerStartRow, jumlahColEnd);
	worksheet.getCell(headerStartRow, jumlahColStart).value = 'Jumlah';
	worksheet.getCell(headerStartRow + 1, jumlahColStart).value = 'H';
	worksheet.getCell(headerStartRow + 1, jumlahColStart + 1).value = 'C';
	worksheet.getCell(headerStartRow + 1, jumlahColStart + 2).value = 'S';
	worksheet.getCell(headerStartRow + 1, jumlahColStart + 3).value = 'T';
	worksheet.getCell(headerStartRow + 1, jumlahColStart + 4).value = 'TB';

	const jamColStart = jumlahColEnd + 1;
	const jamColEnd = jumlahColEnd + 3;
	worksheet.mergeCells(headerStartRow, jamColStart, headerStartRow, jamColEnd);
	worksheet.getCell(headerStartRow, jamColStart).value = 'Jam Kerja';
	worksheet.getCell(headerStartRow + 1, jamColStart).value = 'Efektif';
	worksheet.getCell(headerStartRow + 1, jamColStart + 1).value = 'Jam';
	worksheet.getCell(headerStartRow + 1, jamColStart + 2).value = 'Selisih';

	const holidayHeaderBg = 'FFCDD2';
	for (let r = headerStartRow; r <= headerStartRow + 1; r++) {
		const row = worksheet.getRow(r);
		for (let c = 1; c <= totalCols; c++) {
			const cell = row.getCell(c);
			cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FFFFFF' } };
			cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '2E7D32' } };
			cell.alignment = { horizontal: 'center', vertical: 'middle' };
			cell.border = {
				top: { style: 'thin' },
				bottom: { style: 'thin' },
				left: { style: 'thin' },
				right: { style: 'thin' }
			};

			if (r === headerStartRow + 1 && c >= 3 && c <= dateColEnd) {
				const dateIdx = c - 3;
				const dateStr = dates[dateIdx];
				if (isDateHoliday(dateStr)) {
					cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: holidayHeaderBg } };
					cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'B71C1C' } };
				}
			}
		}
	}

	// 5. Baris Data Bulanan
	let currentDataRow = headerStartRow + 2;

	filteredPegawai.forEach((item, index) => {
		const row = worksheet.getRow(currentDataRow);

		row.getCell(1).value = index + 1;
		row.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };

		row.getCell(2).value = `${item.nama}\n${formatNip(item.nip, 'NIP')}`;
		row.getCell(2).alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };

		dates.forEach((dateStr, idx) => {
			const colIdx = 3 + idx;
			const cell = row.getCell(colIdx);
			cell.alignment = { horizontal: 'center', vertical: 'middle' };

			const dayLog = item.presensiLogs?.[dateStr];
			const statusPegawai = dayLog?.status?.statusPegawai;
			const isHoliday = isDateHoliday(dateStr);

			let symbol = '';
			let cellBg = '';

			switch (statusPegawai) {
				case 'sakit':
					symbol = 'S';
					break;
				case 'tugas':
					symbol = 'T';
					break;
				case 'cuti':
					symbol = 'C';
					break;
				case 'hadir':
					symbol = 'H';
					break;
				case 'belum_presensi':
					symbol = '';
					cellBg = isHoliday ? 'FFCDD2' : '';
					break;
				default:
					symbol = isHoliday ? '' : 'TB';
					cellBg = isHoliday ? 'FFCDD2' : 'FFCDD2';
					break;
			}

			cell.value = symbol;
			if (cellBg) {
				cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: cellBg } };
			}
		});

		const summary = item.jumlahPresensi;
		const colLetterDatesEnd = worksheet.getColumn(dateColEnd).letter;
		const rekapFormulas = [
			{
				formula: `=IF(COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "H")>0, COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "H"), "-")`,
				result: summary?.hariHadir && summary.hariHadir > 0 ? summary.hariHadir : '-'
			},
			{
				formula: `=IF(COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "C")>0, COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "C"), "-")`,
				result: summary?.hariCuti && summary.hariCuti > 0 ? summary.hariCuti : '-'
			},
			{
				formula: `=IF(COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "S")>0, COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "S"), "-")`,
				result: summary?.hariSakit && summary.hariSakit > 0 ? summary.hariSakit : '-'
			},
			{
				formula: `=IF(COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "T")>0, COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "T"), "-")`,
				result: summary?.hariTugas && summary.hariTugas > 0 ? summary.hariTugas : '-'
			},
			{
				formula: `=IF(COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "TB")>0, COUNTIF(C${currentDataRow}:${colLetterDatesEnd}${currentDataRow}, "TB"), "-")`,
				result: summary?.hariAlpa && summary.hariAlpa > 0 ? summary.hariAlpa : '-'
			}
		];

		rekapFormulas.forEach((rf, idx) => {
			const colIdx = jumlahColStart + idx;
			const cell = row.getCell(colIdx);
			cell.value = { formula: rf.formula, result: rf.result as string | number };
			cell.alignment = { horizontal: 'center', vertical: 'middle' };
		});

		row.getCell(jamColStart).value =
			typeof summary?.jamKerjaEfektif === 'number' ? Number(summary.jamKerjaEfektif.toFixed(2)) : '-';
		row.getCell(jamColStart).alignment = { horizontal: 'center', vertical: 'middle' };

		row.getCell(jamColStart + 1).value =
			typeof summary?.jamKerja === 'number' ? Number(summary.jamKerja.toFixed(2)) : '-';
		row.getCell(jamColStart + 1).alignment = { horizontal: 'center', vertical: 'middle' };

		const colLetterEfektif = worksheet.getColumn(jamColStart).letter;
		const colLetterJam = worksheet.getColumn(jamColStart + 1).letter;
		const diff =
			typeof summary?.jamKerja === 'number' && typeof summary?.jamKerjaEfektif === 'number'
				? summary.jamKerja - summary.jamKerjaEfektif
				: null;

		row.getCell(jamColStart + 2).value = {
			formula: `=IFERROR(ROUND(${colLetterJam}${currentDataRow}-${colLetterEfektif}${currentDataRow}, 2), "-")`,
			result: diff !== null ? Number(diff.toFixed(2)) : '-'
		};
		if (diff !== null && diff < 0) {
			row.getCell(jamColStart + 2).fill = {
				type: 'pattern',
				pattern: 'solid',
				fgColor: { argb: 'FFCDD2' }
			};
		}
		row.getCell(jamColStart + 2).alignment = { horizontal: 'center', vertical: 'middle' };

		for (let c = 1; c <= totalCols; c++) {
			worksheet.getCell(currentDataRow, c).border = {
				top: { style: 'thin' },
				bottom: { style: 'thin' },
				left: { style: 'thin' },
				right: { style: 'thin' }
			};
			worksheet.getCell(currentDataRow, c).font = { name: 'Arial', size: 9 };
		}

		currentDataRow++;
	});

	// Row Keterangan:
	let newRow = currentDataRow + 1;
	worksheet.getCell(newRow, 1).value = 'Keterangan:';
	worksheet.getCell(newRow, 1).font = { name: 'Arial', size: 9, bold: true };
	newRow++;

	// Row A: Simbol Kehadiran
	worksheet.getCell(newRow, 1).value = 'A.';
	worksheet.getCell(newRow, 1).font = { name: 'Arial', size: 9, bold: true };
	worksheet.getCell(newRow, 2).value = 'Simbol Kehadiran:';
	worksheet.getCell(newRow, 2).font = { name: 'Arial', size: 9, bold: true };

	const styleBox = (cell: ExcelJS.Cell, val: string, bg?: string) => {
		cell.value = val;
		cell.border = {
			top: { style: 'thin' },
			bottom: { style: 'thin' },
			left: { style: 'thin' },
			right: { style: 'thin' }
		};
		cell.alignment = { horizontal: 'center', vertical: 'middle' };
		cell.font = { name: 'Arial', size: 9, bold: true };
		if (bg) {
			cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
		}
	};

	styleBox(worksheet.getCell(newRow, 3), 'H');
	worksheet.getCell(newRow, 4).value = 'Hadir';
	worksheet.getCell(newRow, 4).font = { name: 'Arial', size: 9 };

	styleBox(worksheet.getCell(newRow, 7), 'C');
	worksheet.getCell(newRow, 8).value = 'Cuti';
	worksheet.getCell(newRow, 8).font = { name: 'Arial', size: 9 };

	styleBox(worksheet.getCell(newRow, 12), 'S');
	worksheet.getCell(newRow, 13).value = 'Sakit';
	worksheet.getCell(newRow, 13).font = { name: 'Arial', size: 9 };

	styleBox(worksheet.getCell(newRow, 17), 'T');
	worksheet.getCell(newRow, 18).value = 'Tugas';
	worksheet.getCell(newRow, 18).font = { name: 'Arial', size: 9 };

	styleBox(worksheet.getCell(newRow, 23), 'TB', 'FFCDD2');
	worksheet.getCell(newRow, 24).value = 'Tanpa Berita';
	worksheet.getCell(newRow, 24).font = { name: 'Arial', size: 9 };
	newRow += 1;
	const emptyRowKet1 = worksheet.getRow(newRow);
	emptyRowKet1.height = 8;
	newRow = emptyRowKet1.number + 1;
	// Row B: Jadwal Kerja
	worksheet.getCell(newRow, 1).value = 'B.';
	worksheet.getCell(newRow, 1).font = { name: 'Arial', size: 9, bold: true };
	worksheet.getCell(newRow, 2).value = 'Jadwal Kerja';
	worksheet.getCell(newRow, 2).font = { name: 'Arial', size: 9, bold: true };

	const jadwalStrings = getJadwalKerjaListShared({
		pengaturan: data.pengaturan,
		tahun: data.tahun,
		bulan: data.bulan
	});
	if (jadwalStrings.length === 0) {
		worksheet.getCell(newRow, 3).value = '-';
		worksheet.getCell(newRow, 3).font = { name: 'Arial', size: 9 };
		newRow += 1;
	} else {
		jadwalStrings.forEach((str, idx) => {
			worksheet.getCell(newRow, 3).value = `${idx + 1}.`;
			worksheet.getCell(newRow, 3).font = { name: 'Arial', size: 9 };
			worksheet.mergeCells(newRow, 4, newRow, totalCols);
			worksheet.getCell(newRow, 4).value = str;
			worksheet.getCell(newRow, 4).font = { name: 'Arial', size: 9 };
			newRow++;
		});
	}
	// Row C: Hari Libur
	const hariLibur = data.pengaturan.hariLibur?.filter((hl) => hl.tipe !== 'libur_jadwal');
	if (hariLibur.length) {
		const emptyRowKet2 = worksheet.getRow(newRow);
		emptyRowKet2.height = 8;
		newRow = emptyRowKet2.number + 1;
		worksheet.getCell(newRow, 1).value = 'C.';
		worksheet.getCell(newRow, 1).font = { name: 'Arial', size: 9, bold: true };
		worksheet.getCell(newRow, 2).value = 'Hari Libur';
		worksheet.getCell(newRow, 2).font = { name: 'Arial', size: 9, bold: true };

		const groupedLibur = getHariLiburMapped(hariLibur);

		if (groupedLibur.length === 0) {
			worksheet.getCell(newRow, 3).value = '-';
			worksheet.getCell(newRow, 3).font = { name: 'Arial', size: 9 };
			newRow += 2;
		} else {
			groupedLibur.forEach((item, idx) => {
				worksheet.getCell(newRow, 3).value = `${idx + 1}.`;
				worksheet.getCell(newRow, 3).font = { name: 'Arial', size: 9 };
				worksheet.mergeCells(newRow, 4, newRow, totalCols);
				worksheet.getCell(newRow, 4).value =
					`${item.dateFormatted} - ${item.keterangan} (${item.tipe === 'libur_nasional' ? 'Libur Nasional' : 'Cuti Bersama'})`;
				worksheet.getCell(newRow, 4).font = { name: 'Arial', size: 9 };
				newRow++;
			});
			newRow++;
		}
	}

	// Tulis Tanda Tangan
	const lastRow = drawSignatures({ worksheet, startRow: newRow, totalCols, settings });
	const printArea = `A1:${numberToColumn(totalCols)}${lastRow + 2}`;
	setPageSetup({
		worksheet,
		headerStartRow,
		headerEndRow: headerStartRow + 1,
		printArea,
		orientation: 'landscape'
	});

	const buffer = await workbook.xlsx.writeBuffer();
	const fileName = `Laporan_Bulanan_Presensi_${periode.replace(/\s+/g, '_')}_${data?.skpd?.singkatan}`;
	saveAs(
		new Blob([buffer]),
		`${fileName
			.replace(/[^\w\s]|(?!\S)\s+/g, '_')
			?.trim()
			?.substring(0, 150)}.xlsx`
	);
};
