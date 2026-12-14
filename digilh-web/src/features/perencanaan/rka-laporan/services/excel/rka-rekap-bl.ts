import type { Workbook } from 'exceljs';

import type { LapRkaSubGiat } from '../../types';
import { generateSheetRekapBelanjaMurni } from './rka-rekap-bl-murni';
import { generateSheetRekapBelanjaPerubahan } from './rka-rekap-bl-perubahan';

export { generateSheetRekapBelanjaMurni, generateSheetRekapBelanjaPerubahan };

/**
 * Dispatcher function for RKA Rekapitulasi Belanja Sub Kegiatan SKPD
 */
export const generateSheetRekapBelanja = async (
	workbook: Workbook,
	data: LapRkaSubGiat,
	isPerubahan: boolean,
	excelFormulaType: 'sum' | 'subtotal',
	hasRincianSheet = true
) => {
	if (isPerubahan) {
		return generateSheetRekapBelanjaPerubahan(workbook, data, excelFormulaType, hasRincianSheet);
	}
	return generateSheetRekapBelanjaMurni(workbook, data, excelFormulaType, hasRincianSheet);
};
