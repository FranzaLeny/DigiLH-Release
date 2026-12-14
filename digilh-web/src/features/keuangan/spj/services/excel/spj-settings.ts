import type { Workbook } from 'exceljs';

import { FONT } from '@/features/perencanaan/rka-laporan/services/excel/helpers';
import { formatLongDate } from '@/shared/utils/date';
import type { SpjExcelSettings } from '../../types/excel';

export const generateSheetSettingsSpj = (
	workbook: Workbook,
	settings?: SpjExcelSettings,
	tahun: number = new Date().getFullYear()
) => {
	const worksheet = workbook.addWorksheet('SETTINGS');
	worksheet.views = [{ showGridLines: false }];

	const formattedDate = formatLongDate(settings?.tanggalTtd) || formatLongDate(new Date());

	const signerCity = settings?.lokasiTtd?.trim() || 'Lewoleba';
	const signerTitle = settings?.jabatanKepalaSkpd?.trim() || 'PENGGUNA ANGGARAN';
	const signerName =
		settings?.namaKepalaSkpd?.trim() || '..................................................';
	const signerNip =
		settings?.nipKepalaSkpd?.trim() || '..................................................';
	const signerPangkat = settings?.pangkatKepalaSkpd?.trim() || '-';

	worksheet.columns = [
		{ key: 'blank', width: 25, style: { font: { ...FONT, bold: true } } },
		{ key: 'key', width: 25, style: { font: { ...FONT, bold: true } } },
		{ key: 'separate', width: 5, style: { font: FONT, numFmt: '@' } },
		{ key: 'val', width: 45, style: { font: FONT, numFmt: '@' } }
	];
	const firstRow = worksheet.addRow([undefined, 'MASTER DATA']);
	firstRow.height = 40;
	const cellMaster = firstRow.getCell(2);
	cellMaster.font = { ...FONT, bold: true, size: 16 };
	cellMaster.alignment = { horizontal: 'center' };
	worksheet.mergeCellsWithoutStyle(firstRow.number, 2, firstRow.number, 4);

	const data: [string, string | number][] = [
		['NAMA_DOKUMEN', 'Laporan Pertanggungjawaban SKPD'],
		['SINGKATAN_DOKUMEN', 'SPJ ADMINISTRATIF'],
		['TAHUN', tahun],
		['LOKASI_TTD', signerCity],
		['TANGGAL_TTD', formattedDate],
		['JABATAN_KEPALA', signerTitle],
		['NIP_KEPALA', signerNip],
		['PANGKAT_KEPALA', signerPangkat],
		['NAMA_KEPALA', signerName]
	];
	let lastAddress: string = '';
	data.forEach(([key, val]) => {
		const row = worksheet.addRow([undefined, key, ':', val]);
		row.height = 25;
		const cellVal = row.getCell(4);
		cellVal.border = { bottom: { style: 'dotted', color: { argb: 'A9A9A9' } } };
		cellVal.name = key;
		cellVal.protection = { locked: false };
		lastAddress = cellVal.address;
	});
	worksheet.protect('', {
		deleteColumns: false,
		deleteRows: false,
		formatCells: true,
		formatColumns: true,
		formatRows: true,
		insertColumns: true,
		insertRows: true
	});
	worksheet.views = [{ state: 'normal', activeCell: lastAddress }];
};
