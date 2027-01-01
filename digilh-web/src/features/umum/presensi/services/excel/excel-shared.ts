import type ExcelJS from 'exceljs';

import { INITIAL_DEFAULT_VALUES } from '@/features/umum/kop-surat/constants';
import type { KopSurat, TextStyle } from '@/features/umum/kop-surat/types';
import { APP_LOGO_URL } from '@/shared/config/app-config';
import { formatLongDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import type { PresensiReportSettings } from '../../providers/report-settings-provider';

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

export type DrawSignaturesParams = {
	worksheet: ExcelJS.Worksheet;
	startRow: number;
	totalCols: number;
	settings: PresensiReportSettings;
};

export const drawSignatures = ({
	worksheet,
	startRow,
	totalCols,
	settings
}: DrawSignaturesParams) => {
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

export type SetPageSetupParams = {
	worksheet: ExcelJS.Worksheet;
	headerStartRow: number;
	headerEndRow?: number;
	printArea?: string;
	orientation?: 'portrait' | 'landscape';
};

export const setPageSetup = (params: SetPageSetupParams) => {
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
export type DrawKopSuratParams = {
	worksheet: ExcelJS.Worksheet;
	workbook: ExcelJS.Workbook;
	kopSurat: KopSurat | null | undefined;
	totalCols: number;
};

export const drawKopSurat = async (params: DrawKopSuratParams): Promise<number> => {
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
