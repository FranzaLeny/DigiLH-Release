import type { LaporanSpjItem } from '../../../types';
import type { SpjFlatRow } from '../../../types/excel';
import { splitKodeRekening } from '../helpers';

export const convertToFlatRows = (spjData: LaporanSpjItem[], totalText?: string): SpjFlatRow[] => {
	const result: SpjFlatRow[] = [];
	let minLevel = 0;
	const flatten = (items: LaporanSpjItem[], parentLevel: number = 0) => {
		for (const item of items) {
			const segments = splitKodeRekening(item.kode);
			const parts = segments.filter((d) => !!d);
			const isBku1 = item.kodeUrut.startsWith('bku.001');
			const isBku2 = item.kodeUrut.startsWith('bku.002');
			const isAkun = item.kode.startsWith('5') && parts.length <= 6;
			const isGroupBku1 = isBku1 && parts.length < 3;
			const isGroupBku2 = isBku2 && (parts.length <= 5 || !isAkun);
			const isLeaf = isBku1 ? !isGroupBku1 : isBku2 ? !isGroupBku2 : true;
			const level = item.level || parentLevel + 1;
			minLevel = Math.min(minLevel, level);
			result.push({
				id: item.kodeUrut,
				group: level,
				level: level,
				kode: item.kode,
				kodeSegments: isAkun ? segments : [item.kode],
				uraian: item.uraian,
				pagu: item.pagu || 0,
				lsGaji: item.lsGaji || [],
				lsLain: item.lsLain || [],
				upGuTu: item.upGuTu || [],
				isLeaf,
				isGroup: isBku1 ? isGroupBku1 : isBku2 ? isGroupBku2 : !isLeaf,
				isAkun
			});
		}
	};

	flatten(spjData);
	if (totalText) {
		result.push({
			group: minLevel - 1,
			level: minLevel - 1,
			kode: '',
			kodeSegments: [],
			uraian: totalText,
			pagu: 0,
			lsGaji: [],
			lsLain: [],
			upGuTu: [],
			isLeaf: false,
			isGroup: true,
			isAkun: false,
			id: ''
		});
	}
	return result;
};
