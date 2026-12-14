import type { Workbook } from 'exceljs';

import type { LapRkaSubGiatItem } from '../../types';
import { generateSheetRkaRinciMurni } from './rka-rinci-murni';
import { generateSheetRkaRinciPerubahan } from './rka-rinci-perubahan';

export { generateSheetRkaRinciMurni, generateSheetRkaRinciPerubahan };

/**
 * Dispatcher function for RKA Rincian Belanja Sub Kegiatan
 */
export const generateSheetRkaRinci = async ({
	workbook,
	itemGiat,
	numGiat,
	isPerubahan,
	excelFormulaType,
	tapdCount,
	isJadwalPerubahan,
	isDummy
}: {
	workbook: Workbook;
	itemGiat: LapRkaSubGiatItem;
	numGiat: number;
	isPerubahan: boolean;
	excelFormulaType: 'sum' | 'subtotal';
	tapdCount: number;
	isJadwalPerubahan: boolean;
	isDummy?: boolean;
}) => {
	if (isPerubahan) {
		return generateSheetRkaRinciPerubahan({
			itemGiat,
			numSubGiat: numGiat,
			workbook,
			excelFormulaType,
			tapdCount,
			isMurni: !isJadwalPerubahan,
			isDummy
		});
	}
	return generateSheetRkaRinciMurni({
		itemGiat,
		numGiat,
		workbook,
		excelFormulaType,
		tapdCount,
		isDummy
	});
};
