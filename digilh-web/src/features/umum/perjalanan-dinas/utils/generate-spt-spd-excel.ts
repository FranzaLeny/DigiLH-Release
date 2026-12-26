import { INITIAL_DEFAULT_VALUES as DEFAULT_KOP_SURAT } from '@/features/umum/kop-surat/constants';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import { formatLongDate } from '@/shared/utils/date';
import { saveWorkbook } from '@/shared/utils/excel';
import { formatPangkat, resolveNomorSuratPreview } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import { toSlug } from '@/shared/utils/text';
import type { PerjalananDinas } from '../types';

const TEMPLATE_EXCEL_URL = '/template/template_spt_spd.xlsx';
const MAX_DASAR_ROWS = 10;
const MAX_TUJUAN_ROWS = 10;
const MAX_PELAKSANA_ROWS = 15;

const DASAR_START_ROW = 37;
const TUJUAN_START_ROW = 50;
const PELAKSANA_START_ROW = 63;

const PASSWORD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?';

const generateRandomSheetPassword = (): string => {
	const bytes = new Uint32Array(7);
	crypto.getRandomValues(bytes);
	const length = 4 + (bytes[0] % 3); // 4..6 karakter
	let result = '';
	for (let i = 0; i < length; i++) {
		result += PASSWORD_CHARS[bytes[i + 1] % PASSWORD_CHARS.length];
	}
	return result;
};

const resolveKopValues = (data: PerjalananDinas, defaultKopSurat?: KopSurat | null) => {
	const selectedKop = data.kopSurat?.jenis === 1 ? data.kopSurat : null;
	const spdKop = data.spdKopSurat?.jenis === 1 ? data.spdKopSurat : null;
	const fallbackKop = defaultKopSurat?.jenis === 1 ? defaultKopSurat : null;
	const sourceKop = selectedKop || spdKop || fallbackKop;

	const kop1 = sourceKop?.topBaris1?.trim() || DEFAULT_KOP_SURAT.topBaris1;
	const kop2 =
		sourceKop?.topBaris2?.trim() ||
		data.skpd?.nama?.trim().toUpperCase() ||
		DEFAULT_KOP_SURAT.topBaris2;
	const rawAlamatLines = [
		sourceKop?.topBaris3,
		sourceKop?.topBaris4,
		sourceKop?.topBaris5,
		sourceKop?.topBaris6
	]
		.map((line) => line?.trim())
		.filter((line): line is string => Boolean(line));

	const alamatLines =
		rawAlamatLines.length > 0
			? rawAlamatLines
			: [DEFAULT_KOP_SURAT.topBaris3, DEFAULT_KOP_SURAT.topBaris4, DEFAULT_KOP_SURAT.topBaris5]
					.map((line) => line?.trim())
					.filter((line): line is string => Boolean(line));

	return { kop1, kop2, alamatKop: alamatLines.join('\n') };
};

export const generateSptSpdExcel = async (
	data: PerjalananDinas,
	options?: {
		defaultKopSurat?: KopSurat | null;
		formatPangkat?: (
			value?:
				| {
						pangkat?: string | null;
						golongan?: string | null;
						ruang?: string | null;
						keterangan?: string | null;
				  }
				| string
				| null
		) => string;
	}
): Promise<void> => {
	const response = await fetch(TEMPLATE_EXCEL_URL);
	if (!response.ok) {
		throw new Error('Gagal mengunduh template Excel SPT & SPD');
	}

	const arrayBuffer = await response.arrayBuffer();
	const { Workbook } = await import('exceljs');
	const workbook = new Workbook();
	await workbook.xlsx.load(arrayBuffer);

	const inputSheet = workbook.getWorksheet('INPUT');
	if (!inputSheet) {
		throw new Error('Sheet INPUT tidak ditemukan pada template Excel');
	}

	const { kop1, kop2, alamatKop } = resolveKopValues(data, options?.defaultKopSurat);

	const nomorSpt =
		resolveNomorSuratPreview({
			template: data.noTemplate,
			penomoranTemplate: data.penomoran?.template,
			tanggal: data.tanggal,
			sifat: 'B',
			klasifikasiKode: data.klasifikasi?.kode,
			kode: data.penomoran?.kode,
			kodeSkpd: data.penomoran?.kodeSkpd,
			noUrut: data.noUrut,
			noPlaceholder: '       '
		}) || '-';

	const nomorSpd = data.withSpd
		? resolveNomorSuratPreview({
				template: data.spdNoTemplate,
				penomoranTemplate: data.spdPenomoran?.template,
				tanggal: data.spdTanggal,
				sifat: 'B',
				klasifikasiKode: data.spdKlasifikasi?.kode || data.klasifikasi?.kode,
				kode: data.spdPenomoran?.kode || data.penomoran?.kode,
				kodeSkpd: data.spdPenomoran?.kodeSkpd || data.penomoran?.kodeSkpd,
				noUrut: data.spdNoUrut,
				noPlaceholder: '       '
			}) || '-'
		: '-';

	// A. DATA INSTANSI / KOP SURAT & PEJABAT (D6:D14)
	inputSheet.getCell('D6').value = kop1;
	inputSheet.getCell('D7').value = kop2;
	const alamatCell = inputSheet.getCell('D8');
	alamatCell.value = alamatKop;
	alamatCell.alignment = { ...alamatCell.alignment, wrapText: true };

	const sptSheet = workbook.getWorksheet('SPT');
	if (sptSheet) {
		const sptAlamatCell = sptSheet.getCell('B4');
		sptAlamatCell.alignment = { ...sptAlamatCell.alignment, wrapText: true };
	}
	const spdSheet = workbook.getWorksheet('SPD');
	if (spdSheet) {
		const spdAlamatCell = spdSheet.getCell('B4');
		spdAlamatCell.alignment = { ...spdAlamatCell.alignment, wrapText: true };
	}
	inputSheet.getCell('D9').value = data.tempatBerangkat || data.tempatTtd || 'Lewoleba';
	inputSheet.getCell('D10').value = data.spdJabatanTtd || data.jabatanTtd || data.skpd?.nama || '-';
	const rawPangkatTtd = data.pangkatTtd || data.spdPangkatTtd;
	const pangkatTtdFormatted =
		(rawPangkatTtd && options?.formatPangkat?.(rawPangkatTtd)) || rawPangkatTtd || '-';

	inputSheet.getCell('D11').value = data.jabatanTtd || '-';
	inputSheet.getCell('D12').value = data.namaTtd || data.spdNamaTtd || '-';
	inputSheet.getCell('D13').value = pangkatTtdFormatted;
	inputSheet.getCell('D14').value = formatNip(data.nipTtd || data.spdNipTtd) || '-';

	// B. DATA UMUM SURAT & PERJALANAN DINAS (D17:D33)
	inputSheet.getCell('D17').value = nomorSpt;
	inputSheet.getCell('D18').value = formatLongDate(data.tanggal) || '-';
	inputSheet.getCell('D19').value = '1';
	inputSheet.getCell('D20').value = data.spdKlasifikasi?.kode || data.klasifikasi?.kode || '';
	inputSheet.getCell('D21').value = nomorSpd;
	inputSheet.getCell('D22').value = data.spdTanggal ? formatLongDate(data.spdTanggal) : '-';
	inputSheet.getCell('D23').value = data.maksudPd || '-';
	inputSheet.getCell('D24').value =
		data.isLanjutan && data.maksudPdLanjutan ? data.maksudPdLanjutan : '-';
	inputSheet.getCell('D25').value = data.alatAngkut || '-';
	inputSheet.getCell('D26').value = data.tempatTujuan || '-';
	inputSheet.getCell('D27').value = formatLongDate(data.tanggalBerangkat) || '-';
	inputSheet.getCell('D28').value = formatLongDate(data.tanggalPulang) || '-';
	inputSheet.getCell('D29').value = `${data.jumlahHari} hari`;
	// D30 tetap menggunakan formula =D7 dari template
	inputSheet.getCell('D31').value = data.kodeRekening || '-';
	inputSheet.getCell('D32').value = '-';
	inputSheet.getCell('D33').value = 1;

	// C. DASAR TUGAS SPT (C37:C46)
	const dasarList = (data.dasar ?? []).slice(0, MAX_DASAR_ROWS);
	for (let i = 0; i < MAX_DASAR_ROWS; i++) {
		const rowNumber = DASAR_START_ROW + i;
		inputSheet.getCell(`C${rowNumber}`).value = dasarList[i]?.dasar ?? '';
	}

	// D. MAKSUD / TUJUAN "UNTUK" PADA SPT (C50:C59)
	const tujuanList = (data.tujuan ?? []).slice(0, MAX_TUJUAN_ROWS);
	for (let i = 0; i < MAX_TUJUAN_ROWS; i++) {
		const rowNumber = TUJUAN_START_ROW + i;
		inputSheet.getCell(`C${rowNumber}`).value = tujuanList[i]?.tujuan ?? '';
	}

	// E. DATA PEGAWAI PELAKSANA PERJALANAN DINAS (C63:H77)
	const pelaksanaSorted = [...(data.pelaksana ?? [])]
		.sort((a, b) => (a.nomorUrut ?? 0) - (b.nomorUrut ?? 0))
		.slice(0, MAX_PELAKSANA_ROWS);

	for (let i = 0; i < MAX_PELAKSANA_ROWS; i++) {
		const rowNumber = PELAKSANA_START_ROW + i;
		const p = pelaksanaSorted[i];

		if (p) {
			const pangkatPelaksana =
				formatPangkat(p.pangkatGolongan) ||
				(p.pangkatGol && options?.formatPangkat?.(p.pangkatGol)) ||
				p.pangkatGol ||
				'-';
			inputSheet.getCell(`C${rowNumber}`).value = p.nama || '-';
			inputSheet.getCell(`D${rowNumber}`).value = pangkatPelaksana;
			inputSheet.getCell(`E${rowNumber}`).value = formatNip(p.nip) || '-';
			inputSheet.getCell(`F${rowNumber}`).value = p.jabatan || '-';
			inputSheet.getCell(`G${rowNumber}`).value = data.tingkatPd || '-';
			inputSheet.getCell(`H${rowNumber}`).value = p.tanggalLahir ? formatLongDate(p.tanggalLahir) : '';
		} else {
			inputSheet.getCell(`C${rowNumber}`).value = '';
			inputSheet.getCell(`D${rowNumber}`).value = '';
			inputSheet.getCell(`E${rowNumber}`).value = '';
			inputSheet.getCell(`F${rowNumber}`).value = '';
			inputSheet.getCell(`G${rowNumber}`).value = '';
			inputSheet.getCell(`H${rowNumber}`).value = '';
		}
	}

	workbook.calcProperties.fullCalcOnLoad = true;

	const usedPasswords = new Set<string>();
	for (const sheet of workbook.worksheets) {
		let password = generateRandomSheetPassword();
		while (usedPasswords.has(password)) {
			password = generateRandomSheetPassword();
		}
		usedPasswords.add(password);

		sheet.getCell('A7').value = password;
		await sheet.protect(password, {
			selectLockedCells: true,
			selectUnlockedCells: true,
			formatCells: false,
			formatColumns: true,
			formatRows: true,
			insertColumns: false,
			insertRows: false,
			insertHyperlinks: false,
			deleteColumns: false,
			deleteRows: false,
			sort: false,
			autoFilter: true,
			pivotTables: false
		});
	}

	const pelaksanaUtama = toSlug(pelaksanaSorted.at(0)?.nama || 'spt-spd');
	const fileName = `SPT-SPD-${pelaksanaUtama}-${data.tanggalBerangkat}`;
	await saveWorkbook(workbook, fileName);
};
