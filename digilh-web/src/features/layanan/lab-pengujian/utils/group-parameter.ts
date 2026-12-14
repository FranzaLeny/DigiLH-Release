import type { LabPengujianDetailRow } from '../types';

export const KELOMPOK_ORDER = [
	'AIR-FISIKA',
	'AIR-KIMIA',
	'AIR-MIKROBIOLOGI',
	'UDARA-AMBIEN',
	'UDARA-KEBISINGAN',
	'TANAH-FISIKA'
] as const;

export type KelompokOrderType = (typeof KELOMPOK_ORDER)[number];

export const KELOMPOK_REPORT_LABEL: Record<string, string> = {
	'AIR-FISIKA': 'Parameter Fisika',
	'AIR-KIMIA': 'Parameter Kimia',
	'AIR-MIKROBIOLOGI': 'Parameter Mikrobiologi',
	'UDARA-AMBIEN': 'Parameter Udara Ambien',
	'UDARA-KEBISINGAN': 'Parameter Kebisingan',
	'TANAH-FISIKA': 'Parameter Fisika Tanah'
};

export type GroupedParameterItem = { no: number; row: LabPengujianDetailRow };

export type GroupedParameter = {
	kelompokKey: string;
	huruf: string | null;
	rawLabel: string;
	label: string;
	items: GroupedParameterItem[];
};

export const getGroupReportLabel = (kelompok: string): string => {
	const trimmed = kelompok.trim();
	return KELOMPOK_REPORT_LABEL[trimmed] || trimmed || 'Lainnya';
};

export const groupParameterLhp = (detail: LabPengujianDetailRow[] = []): GroupedParameter[] => {
	if (!detail || detail.length === 0) return [];

	// 1. Group items by kelompokParameter, preserving detail sequence
	const groupedMap = new Map<string, LabPengujianDetailRow[]>();

	for (const item of detail) {
		const key = item.kelompokParameter?.trim() || 'LAINNYA';
		const existing = groupedMap.get(key);
		if (existing) {
			existing.push(item);
		} else {
			groupedMap.set(key, [item]);
		}
	}

	// 2. Sort groups according to KELOMPOK_ORDER; unknown groups at end alphabetically
	const keys = Array.from(groupedMap.keys());
	keys.sort((a, b) => {
		const indexA = (KELOMPOK_ORDER as readonly string[]).indexOf(a);
		const indexB = (KELOMPOK_ORDER as readonly string[]).indexOf(b);

		const isKnownA = indexA !== -1;
		const isKnownB = indexB !== -1;

		if (isKnownA && isKnownB) {
			return indexA - indexB;
		}
		if (isKnownA && !isKnownB) {
			return -1;
		}
		if (!isKnownA && isKnownB) {
			return 1;
		}
		return a.localeCompare(b);
	});

	const totalGroups = keys.length;
	let currentNo = 1;

	return keys.map((key, index) => {
		const items = groupedMap.get(key) || [];
		const rawLabel = getGroupReportLabel(key);
		const huruf = totalGroups >= 2 ? String.fromCharCode(65 + index) : null;
		const label = huruf ? `${huruf}. ${rawLabel}` : rawLabel;

		const mappedItems: GroupedParameterItem[] = items.map((row) => ({ no: currentNo++, row }));

		return { kelompokKey: key, huruf, rawLabel, label, items: mappedItems };
	});
};
