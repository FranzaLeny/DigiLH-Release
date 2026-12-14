import { formatDate, formatRange } from '@/shared/utils/date';
import { applyRowBorder, initWorkbook, saveWorkbook, setHorizontal } from '@/shared/utils/excel';
import { formatNip } from '@/shared/utils/nip';
import type { PerjalananDinasRekapItem } from './types';

export type ExportRekapPerjalananDinasParams = {
	items: PerjalananDinasRekapItem[];
	namaSkpd?: string;
	tahun: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
	namaPegawai?: string;
	statusLabel?: string;
};

export const exportRekapPerjalananDinasToExcel = async (
	params: ExportRekapPerjalananDinasParams
) => {
	const { items, namaSkpd, tahun, tanggalMulai, tanggalAkhir, namaPegawai, statusLabel } = params;
	const workbook = initWorkbook({ title: 'Rekapitulasi Perjalanan Dinas' });
	const worksheet = workbook.addWorksheet('Rekap Perjalanan Dinas', {
		pageSetup: {
			paperSize: 9,
			orientation: 'landscape',
			fitToPage: true,
			fitToWidth: 1,
			fitToHeight: 0
		}
	});

	worksheet.columns = [
		{ key: 'no', width: 8 },
		{ key: 'namaNip', width: 30 },
		{ key: 'jabatan', width: 26 },
		{ key: 'pangkatGol', width: 14 },
		{ key: 'nomorStSpd', width: 28 },
		{ key: 'tanggalBerangkat', width: 18 },
		{ key: 'tanggalPulang', width: 18 },
		{ key: 'tujuan', width: 22 },
		{ key: 'maksud', width: 34 },
		{ key: 'hari', width: 10 },
		{ key: 'kodeRekening', width: 22 }
	];

	const totalCols = 11;

	const titleRow = worksheet.addRow(['REKAPITULASI PERJALANAN DINAS']);
	titleRow.font = { bold: true, size: 14 };
	worksheet.mergeCells(1, 1, 1, totalCols);
	setHorizontal(titleRow.getCell(1), 'center');

	const skpdRow = worksheet.addRow([`SKPD: ${namaSkpd || '-'}`]);
	skpdRow.font = { bold: true, size: 11 };
	worksheet.mergeCells(2, 1, 2, totalCols);
	setHorizontal(skpdRow.getCell(1), 'center');

	const periodeText =
		tanggalMulai && tanggalAkhir
			? `Periode: ${formatRange({ startDate: tanggalMulai, endDate: tanggalAkhir })}`
			: `Tahun Anggaran: ${tahun}`;
	const metaParts = [periodeText];
	if (namaPegawai) metaParts.push(`Pegawai: ${namaPegawai}`);
	if (statusLabel) metaParts.push(`Status: ${statusLabel}`);

	const metaRow = worksheet.addRow([metaParts.join(' | ')]);
	metaRow.font = { size: 10 };
	worksheet.mergeCells(3, 1, 3, totalCols);
	setHorizontal(metaRow.getCell(1), 'center');

	worksheet.addRow([]);

	const headerRow = worksheet.addRow([
		'No.',
		'Nama / NIP',
		'Jabatan',
		'Pangkat / Gol',
		'Nomor ST / SPD',
		'Tanggal Berangkat',
		'Tanggal Pulang',
		'Tujuan',
		'Maksud Perjalanan Dinas',
		'Hari',
		'Kode Rekening'
	]);
	headerRow.height = 26;
	applyRowBorder({ row: headerRow, isHeader: true, maxCol: totalCols, wrap: true });

	const flatRows: Array<{
		no: string | number;
		namaNip: string;
		jabatan: string;
		pangkatGol: string;
		nomorStSpd: string;
		tanggalBerangkat: string;
		tanggalPulang: string;
		tujuan: string;
		maksud: string;
		hari: number;
		kodeRekening: string;
	}> = [];

	items.forEach((item, idx) => {
		const namaNip = item.nip ? `${item.nama}\n${formatNip(item.nip, 'NIP')}` : item.nama;
		item.perjalanan.forEach((p, pIdx) => {
			const nomorText =
				[p.nomorSt ? `ST: ${p.nomorSt}` : null, p.nomorSpd ? `SPD: ${p.nomorSpd}` : null]
					.filter(Boolean)
					.join('\n') || '-';
			flatRows.push({
				no: pIdx === 0 ? idx + 1 : '',
				namaNip: pIdx === 0 ? namaNip : '',
				jabatan: pIdx === 0 ? item.jabatan : '',
				pangkatGol: pIdx === 0 ? item.pangkatGol || '-' : '',
				nomorStSpd: nomorText,
				tanggalBerangkat: formatDate(p.tanggalBerangkat, 'd MMM yyyy') || '-',
				tanggalPulang: formatDate(p.tanggalPulang, 'd MMM yyyy') || '-',
				tujuan: p.tempatTujuan,
				maksud: p.maksudPd,
				hari: p.jumlahHari,
				kodeRekening: p.kodeRekening || '-'
			});
		});
	});

	flatRows.forEach((r, idx) => {
		const dataRow = worksheet.addRow([
			r.no,
			r.namaNip,
			r.jabatan,
			r.pangkatGol,
			r.nomorStSpd,
			r.tanggalBerangkat,
			r.tanggalPulang,
			r.tujuan,
			r.maksud,
			r.hari,
			r.kodeRekening
		]);
		applyRowBorder({
			row: dataRow,
			isFirstRow: idx === 0,
			isLastRow: idx === flatRows.length - 1,
			maxCol: totalCols,
			wrap: [2, 3, 5, 8, 9]
		});
		setHorizontal(dataRow.getCell(1), 'center');
		setHorizontal(dataRow.getCell(4), 'center');
		setHorizontal(dataRow.getCell(6), 'center');
		setHorizontal(dataRow.getCell(7), 'center');
		setHorizontal(dataRow.getCell(10), 'center');
	});

	const totalPerjalanan = items.reduce((acc, i) => acc + i.totalPerjalanan, 0);
	const totalHari = items.reduce((acc, i) => acc + i.totalHari, 0);
	const footerRow = worksheet.addRow([
		'',
		`Total Pegawai: ${items.length}`,
		'',
		'',
		`Total Perjalanan: ${totalPerjalanan}`,
		'',
		'',
		'',
		'Total Hari',
		totalHari,
		''
	]);
	footerRow.font = { bold: true };
	applyRowBorder({ row: footerRow, isHeader: true, maxCol: totalCols });
	setHorizontal(footerRow.getCell(10), 'center');

	const safeSkpd = (namaSkpd || 'SKPD').replace(/[^\w\s-]/g, '').trim();
	await saveWorkbook(workbook, `Rekap-Perjalanan-Dinas-${safeSkpd}-${tahun}`);
};
