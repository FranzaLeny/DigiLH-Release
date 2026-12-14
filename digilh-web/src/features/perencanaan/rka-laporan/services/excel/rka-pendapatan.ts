import type { Workbook } from 'exceljs';

import type { LapRkaPendapatan } from '../../types';
import { generateSheetRkaPendapatanMurni } from './rka-pendapatan-murni';
import { generateSheetRkaPendapatanPerubahan } from './rka-pendapatan-perubahan';

export { generateSheetRkaPendapatanMurni, generateSheetRkaPendapatanPerubahan };

/**
 * Dispatcher function for RKA Pendapatan
 */
export const generateSheetRkaPendapatan = async ({
	workbook,
	dataPendapatan,
	isPerubahan,
	excelFormulaType,
	isJadwalPerubahan
}: {
	workbook: Workbook;
	dataPendapatan: LapRkaPendapatan;
	isPerubahan: boolean;
	excelFormulaType: 'sum' | 'subtotal';
	isJadwalPerubahan: boolean;
}) => {
	if (isPerubahan) {
		return generateSheetRkaPendapatanPerubahan({
			workbook,
			dataPendapatan,
			excelFormulaType,
			isMurni: !isJadwalPerubahan
		});
	}
	return generateSheetRkaPendapatanMurni(workbook, dataPendapatan, excelFormulaType);
};
