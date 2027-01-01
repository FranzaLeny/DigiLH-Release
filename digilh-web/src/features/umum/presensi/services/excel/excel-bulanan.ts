import ExcelJS from 'exceljs';
import saveAs from 'file-saver';

import type { KopSurat } from '@/features/umum/kop-surat/types';
import { numberToColumn } from '@/shared/utils/excel';
import { formatNip } from '@/shared/utils/nip';
import type { PresensiReportSettings } from '../../providers/report-settings-provider';
import type { PresensiReportBulanan } from '../../types';
import { getHariLiburMapped, getJadwalKerjaListShared } from '../report';
import { drawKopSurat, drawSignatures, setPageSetup } from './excel-shared';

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
