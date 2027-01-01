import type {
	LapRkaPendapatan,
	LapRkaPendapatanRinciItem,
	LapRkaSubGiat,
	LapRkaSubGiatRinciItem
} from '../../types';

export const getGroupFormulaRange = ({
	items,
	currentIndex,
	startDataRow
}: {
	items: { group: number }[];
	currentIndex: number;
	startDataRow: number;
}): { nextIndex: number; endIndex: number; nextRow: number; endRow: number } | null => {
	const currentGroup = items[currentIndex]?.group ?? 1;
	const nextIndex = currentIndex + 1;
	const calculatedIndex =
		items.length > 0 && items[items.length - 1].group === 10 ? items.length - 2 : items.length - 1;

	const maxIndex = Math.max(0, calculatedIndex);
	let lastIndex = -1;

	for (let i = currentIndex + 1; i <= maxIndex; i++) {
		if (items[i].group <= currentGroup) {
			lastIndex = i;
			break;
		}
	}

	const endIndex = lastIndex === -1 ? maxIndex : lastIndex - 1;
	if (nextIndex > endIndex) return null;

	return { nextIndex, endIndex, nextRow: startDataRow + nextIndex, endRow: startDataRow + endIndex };
};

export const getGroupFormula = ({
	items,
	currentIndex,
	startDataRow,
	colLetter,
	formulaType = 'subtotal'
}: {
	items: { group: number }[];
	currentIndex: number;
	startDataRow: number;
	colLetter: string;
	formulaType?: 'sum' | 'subtotal';
}): string => {
	const bounds = getGroupFormulaRange({ items, currentIndex, startDataRow });
	if (!bounds) return '0';

	if (formulaType !== 'sum') {
		const range = `${colLetter}${bounds.nextRow}:${colLetter}${bounds.endRow}`;
		return `SUBTOTAL(9,${range})`;
	}

	const directChildRows: number[] = [];
	let minChildGroup = Number.POSITIVE_INFINITY;
	for (let k = bounds.nextIndex; k <= bounds.endIndex; k++) {
		const g = items[k].group;
		if (g <= minChildGroup) {
			minChildGroup = g;
			directChildRows.push(startDataRow + k);
		}
	}

	if (directChildRows.length === 0) return '0';

	const ranges: string[] = [];
	let runStart = directChildRows[0];
	let runEnd = directChildRows[0];
	for (let i = 1; i < directChildRows.length; i++) {
		const r = directChildRows[i];
		if (r === runEnd + 1) {
			runEnd = r;
		} else {
			ranges.push(
				runStart === runEnd
					? `${colLetter}${runStart}`
					: `${colLetter}${runStart}:${colLetter}${runEnd}`
			);
			runStart = r;
			runEnd = r;
		}
	}
	ranges.push(
		runStart === runEnd ? `${colLetter}${runStart}` : `${colLetter}${runStart}:${colLetter}${runEnd}`
	);

	return `SUM(${ranges.join(',')})`;
};

/**
 * Evaluates a single RKA Rincian leaf item total using the same arithmetic order as the Excel cell formula.
 */
export const calcRinciItemTotal = (item: LapRkaSubGiatRinciItem): number => {
	const volumeVal = item.volume?.length
		? item.volume.reduce((acc, v) => acc * (Number(v) || 0), 1)
		: 0;
	const hargaVal =
		typeof item.hargaSatuan === 'number'
			? item.hargaSatuan
			: parseFloat(String(item.hargaSatuan)) || 0;
	const pajakRate = (Number(item.pajak) || 0) / 100;
	const subtotal = hargaVal * volumeVal;
	return subtotal + subtotal * pajakRate;
};

/**
 * Builds a parent-row -> direct-children-rows map for RKA Rincian hierarchy.
 */
export const buildRinciChildrenMap = (
	rincian: LapRkaSubGiatRinciItem[] | undefined,
	startDataRow: number
): Map<number, number[]> => {
	const childrenMap = new Map<number, number[]>();
	const groupTrackers: Record<number, number> = {};

	rincian?.forEach((item, index) => {
		const r = startDataRow + index;
		childrenMap.set(r, []);

		if (item.group <= 6) {
			groupTrackers[item.group] = r;
			for (let lvl = item.group - 1; lvl >= 1; lvl--) {
				if (groupTrackers[lvl]) {
					childrenMap.get(groupTrackers[lvl])?.push(r);
					break;
				}
			}
		} else if (item.group === 7 || item.group === 8) {
			groupTrackers[item.group] = r;
			if (item.group === 7 && groupTrackers[6]) {
				childrenMap.get(groupTrackers[6])?.push(r);
			} else if (item.group === 8 && groupTrackers[7]) {
				childrenMap.get(groupTrackers[7])?.push(r);
			} else if (groupTrackers[6]) {
				childrenMap.get(groupTrackers[6])?.push(r);
			}
		} else if (item.group > 8 && item.group < 10) {
			const parentRow = groupTrackers[8] || groupTrackers[7] || groupTrackers[6];
			if (parentRow) childrenMap.get(parentRow)?.push(r);
		}
	});

	return childrenMap;
};

const isRinciHeaderGroup = (group: number) => group <= 8 || group === 10;

/**
 * Computes expected Excel formula results for every row in an RKA Rincian sheet.
 */
export const computeRinciJumlahResults = ({
	rincian,
	startDataRow,
	excelFormulaType,
	childrenMap
}: {
	rincian: LapRkaSubGiatRinciItem[] | undefined;
	startDataRow: number;
	excelFormulaType: 'sum' | 'subtotal';
	childrenMap: Map<number, number[]>;
}): { rowResults: Map<number, number>; rootHeaders: number[] } => {
	const rowResults = new Map<number, number>();
	if (!rincian || rincian.length === 0) return { rowResults, rootHeaders: [] };

	rincian.forEach((item, index) => {
		if (!isRinciHeaderGroup(item.group)) {
			rowResults.set(startDataRow + index, calcRinciItemTotal(item));
		}
	});

	for (let i = rincian.length - 1; i >= 0; i--) {
		const item = rincian[i];
		if (!isRinciHeaderGroup(item.group) || item.group === 10) continue;

		const currentRow = startDataRow + i;
		let total = 0;

		if (excelFormulaType === 'subtotal') {
			const bounds = getGroupFormulaRange({ items: rincian, currentIndex: i, startDataRow });
			if (bounds) {
				for (let k = bounds.nextIndex; k <= bounds.endIndex; k++) {
					if (!isRinciHeaderGroup(rincian[k].group)) {
						total += rowResults.get(startDataRow + k) ?? 0;
					}
				}
			}
		} else {
			const children = childrenMap.get(currentRow) ?? [];
			for (const childRow of children) {
				total += rowResults.get(childRow) ?? 0;
			}
		}

		rowResults.set(currentRow, total);
	}

	const nonTotalGroups = rincian.map((x) => x.group).filter((g) => g < 10);
	const minGroup = nonTotalGroups.length > 0 ? Math.min(...nonTotalGroups) : 1;
	const rootHeaders = Array.from(childrenMap.keys()).filter(
		(k) => rincian[k - startDataRow]?.group === minGroup
	);

	rincian.forEach((item, index) => {
		if (item.group === 10) {
			const sumTotal = rootHeaders.reduce((acc, r) => acc + (rowResults.get(r) ?? 0), 0);
			rowResults.set(startDataRow + index, sumTotal);
		}
	});

	return { rowResults, rootHeaders };
};

/**
 * Returns a map of kode -> evaluated total for RKA Rincian named-cell groups (group <= 3).
 */
export const getRinciGroupTotalsMap = (
	rincian: LapRkaSubGiatRinciItem[] | undefined,
	excelFormulaType: 'sum' | 'subtotal'
): Map<string, number> => {
	const totals = new Map<string, number>();
	if (!rincian || rincian.length <= 3) return totals;

	const startDataRow = 1;
	const childrenMap = buildRinciChildrenMap(rincian, startDataRow);
	const { rowResults } = computeRinciJumlahResults({
		rincian,
		startDataRow,
		excelFormulaType,
		childrenMap
	});

	rincian.forEach((item, index) => {
		if (item.group <= 3 && item.kode) {
			totals.set(item.kode, rowResults.get(startDataRow + index) ?? 0);
		}
	});

	return totals;
};

/**
 * Computes expected Excel formula results for every row in an RKA Pendapatan sheet.
 */
export const computePendapatanResults = (
	rincian: LapRkaPendapatanRinciItem[] | undefined,
	_excelFormulaType: 'sum' | 'subtotal'
): number[] => {
	if (!rincian || rincian.length === 0) return [];
	const results = rincian.map((item) =>
		item.group === 9 ? (item.volume || 0) * (item.nilai || 0) : 0
	);

	for (let i = rincian.length - 1; i >= 0; i--) {
		if (rincian[i].group === 9) continue;
		const bounds = getGroupFormulaRange({ items: rincian, currentIndex: i, startDataRow: 0 });
		if (!bounds) {
			results[i] = 0;
			continue;
		}
		let sum = 0;
		for (let k = bounds.nextIndex; k <= bounds.endIndex; k++) {
			if (rincian[k].group === 9) {
				sum += results[k];
			}
		}
		results[i] = sum;
	}

	return results;
};

export type SkpdSheetOptions = {
	hasRincianSheet?: boolean;
	hasPendapatanSheet?: boolean;
	excelFormulaType?: 'sum' | 'subtotal';
};

/**
 * Precomputes baseline totals by kode (4.* and 5.*) for RKA SKPD cells so they match
 * the evaluated IFERROR named-cell formulas across Pendapatan and Rincian sheets.
 */
export const buildSkpdBaselineByKode = ({
	dataSubGiat,
	dataPendapatan,
	options
}: {
	dataSubGiat: LapRkaSubGiat;
	dataPendapatan: LapRkaPendapatan;
	options?: SkpdSheetOptions;
}): Map<string, number> => {
	const {
		hasRincianSheet = true,
		hasPendapatanSheet = true,
		excelFormulaType = 'subtotal'
	} = options || {};
	const baselineMap = new Map<string, number>();

	if (hasRincianSheet) {
		for (const sub of dataSubGiat.subKegiatanList || []) {
			const groupTotals = getRinciGroupTotalsMap(sub.rincian, excelFormulaType);
			for (const [kode, val] of groupTotals.entries()) {
				baselineMap.set(kode, (baselineMap.get(kode) ?? 0) + val);
			}
		}
	}

	if (hasPendapatanSheet) {
		const pendRincian = dataPendapatan.rincian || [];
		const pendResults = computePendapatanResults(pendRincian, excelFormulaType);
		pendRincian.forEach((item, index) => {
			if (item.group <= 3 && item.kode) {
				baselineMap.set(item.kode, pendResults[index] ?? 0);
			}
		});
	}

	return baselineMap;
};

export const getSubTotalFormula = (
	items: { group: number }[],
	currentIndex: number,
	startDataRow: number,
	colLetter: string
): string =>
	getGroupFormula({ items, currentIndex, startDataRow, colLetter, formulaType: 'subtotal' });
