import type { Workbook } from 'exceljs';

import { formatLongDate } from '@/shared/utils/date';
import { applyRowBorder } from '@/shared/utils/excel';
import { DEFAULT_TAPD_ANGGOTA, getLaporanRkaOption } from '../../constants';
import type { LapRkaTapdAnggota } from '../../types';
import { FONT } from './excel-layout';

export const generateSheetSettings = async (params: {
	workbook: Workbook;
	lokasiTtd?: string | null;
	tanggalTtd?: string | null;
	namaTtd?: string | null;
	jabatanTtd?: string | null;
	nipTtd?: string | null;
	pangkatTtd?: string | null;
	kodeSkpd?: string | null;
	namaSkpd?: string | null;
	anggotaTapd?: LapRkaTapdAnggota[] | null;
	tahun?: number | null;
	withTapd?: boolean;
	daerah?: string | null;
	docKey?: string;
	protectPassword?: string;
}) => {
	const worksheet = params.workbook.addWorksheet('SETTINGS');

	worksheet.views = [{ showGridLines: false, showRowColHeaders: false }];

	const option = getLaporanRkaOption(params.docKey || 'rka');
	const firstRow = worksheet.addRow([undefined, 'MASTER DATA']);
	firstRow.height = 40;
	const cellMaster = firstRow.getCell(2);
	cellMaster.font = { ...FONT, bold: true, size: 16, color: { argb: 'FF2B2B2B' } };
	cellMaster.alignment = { horizontal: 'center' };
	cellMaster.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF' } };
	worksheet.mergeCellsWithoutStyle(firstRow.number, 2, firstRow.number, 5);

	const formattedDate = formatLongDate(params.tanggalTtd) || formatLongDate(new Date());

	const signerCity = params.lokasiTtd?.trim() || 'Lewoleba';
	const signerTitle = params.jabatanTtd?.trim() || params.namaSkpd || 'SKPD';

	const signerName = params.namaTtd?.trim() || '..................................................';

	const signerNip = params.nipTtd?.trim() || '..................................................';

	const signerPangkat = params.pangkatTtd?.trim() || '';
	const namaDaerah = params.daerah?.trim() || 'KABUPATEN LEMBATA';

	worksheet.columns = [
		{ key: 'blank1', width: 20.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'no', width: 5.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'key', width: 45.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'val', width: 45.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'extra1', width: 35.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } },
		{ key: 'extra2', width: 15.77, style: { font: { ...FONT, bold: true }, numFmt: '@' } }
	];

	for (let i = 1; i <= 20; i++) {
		const col = worksheet.getColumn(i);
		col.fill = { ...col.fill, type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2B2B2B' } };
		col.font = { ...col.font, color: { argb: 'FFB7DEE8' } };
	}
	const data: Array<[string, string | number]> = [
		['NAMA_DOKUMEN', option.title],
		['SINGKATAN_DOKUMEN', option.kode],
		['TAHUN', params.tahun || 0],
		['LOKASI_TTD', signerCity],
		['TANGGAL_TTD', formattedDate],
		['JABATAN_KEPALA', signerTitle],
		['NAMA_KEPALA', signerName],
		['NIP_KEPALA', signerNip],
		['PANGKAT_KEPALA', signerPangkat],
		['DAERAH', namaDaerah]
	];

	// let lastAddress: string = '';
	data.forEach(([key, val]) => {
		const row = worksheet.addRow([undefined, key, undefined, val]);
		worksheet.mergeCellsWithoutStyle(row.number, 2, row.number, 3);
		worksheet.mergeCellsWithoutStyle(row.number, 4, row.number, 5);
		row.height = 25;
		row.getCell(4).name = key;
		row.eachCell({ includeEmpty: true }, (cell, idx) => {
			if (idx === 4 || idx === 5) {
				cell.border = { bottom: { style: 'dotted', color: { argb: 'A9A9A9' } } };
				cell.protection = { locked: false };
				cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: undefined } };
				cell.font = { ...cell.font, color: { argb: undefined } };
			}
		});
	});

	if (params.protectPassword) {
		const pwdRow = worksheet.addRow([
			undefined,
			'PASSWORD_PROTEKSI',
			undefined,
			params.protectPassword
		]);
		worksheet.mergeCellsWithoutStyle(pwdRow.number, 2, pwdRow.number, 3);
		worksheet.mergeCellsWithoutStyle(pwdRow.number, 4, pwdRow.number, 5);
		pwdRow.height = 25;
		pwdRow.getCell(4).name = 'PASSWORD_PROTEKSI';
		pwdRow.eachCell({ includeEmpty: true }, (cell, idx) => {
			if (idx === 4 || idx === 5) {
				cell.border = { bottom: { style: 'dotted', color: { argb: 'A9A9A9' } } };
				cell.protection = { locked: true };
				cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } };
				cell.font = { ...cell.font, bold: true, color: { argb: 'FF92400E' } };
			}
		});
	}

	if (params.withTapd !== false) {
		worksheet.addRow([]);
		const tapdTitleRow = worksheet.addRow([undefined, 'TIM ANGGARAN PEMERINTAH DAERAH']);
		worksheet.mergeCellsWithoutStyle(tapdTitleRow.number, 2, tapdTitleRow.number, 5);
		applyRowBorder({ includeEmpty: false, row: tapdTitleRow, isTitle: true });

		const tapdHeaderRow = worksheet.addRow([undefined, 'NO', 'NAMA', 'NIP', 'JABATAN']);
		applyRowBorder({ includeEmpty: false, row: tapdHeaderRow, isTitle: true });
		const tapdList = params.anggotaTapd?.length ? params.anggotaTapd : DEFAULT_TAPD_ANGGOTA;
		for (let idx = 0; idx < tapdList.length; idx++) {
			const member = tapdList[idx];
			const r = worksheet.addRow([
				undefined,
				idx + 1,
				member?.nama || 'Nama',
				member?.nip || 'NIP',
				member?.jabatan || 'JABATAN'
			]);
			applyRowBorder({
				includeEmpty: false,
				row: r,
				isFirstRow: idx === 0,
				isLastRow: idx === tapdList.length - 1
			});
			r.getCell(2).name = `NO_TAPD_${idx}`;
			r.getCell(3).name = `NAMA_TAPD_${idx}`;
			r.getCell(4).name = `NIP_TAPD_${idx}`;
			r.getCell(5).name = `JABATAN_TAPD_${idx}`;
			r.eachCell((cell) => {
				cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: undefined } };
				cell.font = { ...cell.font, color: { argb: undefined } };
				cell.protection = { locked: false };
			});
		}
	}

	await worksheet.protect(params.protectPassword || '', {
		deleteColumns: false,
		deleteRows: false,
		formatCells: true,
		formatColumns: true,
		formatRows: true,
		insertColumns: true,
		insertRows: true,
		selectLockedCells: Boolean(params.protectPassword)
	});
};
