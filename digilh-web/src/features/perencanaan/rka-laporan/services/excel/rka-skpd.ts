import type { Workbook } from 'exceljs';

import type { LapRkaPendapatan, LapRkaSubGiat } from '../../types';
import type { SkpdSheetOptions } from './helpers';
import { generateSheetRkaSkpdMurni } from './rka-skpd-murni';
import { generateSheetRkaSkpdPerubahan } from './rka-skpd-perubahan';

export { generateSheetRkaSkpdMurni, generateSheetRkaSkpdPerubahan };

/**
 * Dispatcher function for RKA SKPD Summary (Belanja & Pendapatan)
 */
export const generateSheetRkaSkpd = async (
	workbook: Workbook,
	dataSubGiat: LapRkaSubGiat,
	dataPendapatan: LapRkaPendapatan,
	isPerubahan: boolean,
	options?: SkpdSheetOptions
) => {
	if (isPerubahan) {
		return generateSheetRkaSkpdPerubahan(workbook, dataSubGiat, dataPendapatan, options);
	}
	return generateSheetRkaSkpdMurni(workbook, dataSubGiat, dataPendapatan, options);
};
