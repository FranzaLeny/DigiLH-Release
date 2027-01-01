import { tz } from '@date-fns/tz';
import { format } from 'date-fns';
import ExcelJS from 'exceljs';
import saveAs from 'file-saver';

import type { KopSurat } from '@/features/umum/kop-surat/types';
import { formatDate, isValidDate, type ValueDateOrString } from '@/shared/utils/date';
import { numberToColumn } from '@/shared/utils/excel';
import { formatNip } from '@/shared/utils/nip';
import type { PresensiReportSettings } from '../../providers/report-settings-provider';
import type { PresensiReportHarian } from '../../types';
import { drawKopSurat, drawSignatures, setPageSetup } from './excel-shared';

const getWitaTimeFraction = (dateVal: ValueDateOrString): number | null => {
	if (!isValidDate(dateVal)) return null;
	const parsed = new Date(dateVal);
	const timeStr = format(parsed, 'HH:mm:ss', { in: tz('Asia/Makassar') });
	const [h, m, s] = timeStr.split(':').map(Number);
	return (h + m / 60 + s / 3600) / 24;
};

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
