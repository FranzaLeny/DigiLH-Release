import type { StatementPermission } from '@/features/sistem/auth/auth-access';
import { getPermissions } from '@/features/sistem/auth/service';
import { MENU_ITEMS } from '@/shared/config/navigation-config';
import type { SearchCategoryGroup, SearchMenuItem } from '../types';

// Catatan Kategori D (RBAC Exception): getPermissions dipanggil dinamis di sini
// karena resource berasal dari deklarasi konfigurasi navigasi generic (MENU_ITEMS)
// yang mengiterasi seluruh rute sistem, bukan konteks fitur spesifik.
export const checkPermission = (required?: StatementPermission, role?: string | null) => {
	if (!required) return true;
	const [resource, actions] = required;
	const userPermissions = getPermissions(resource, role);
	return actions.every((a) => userPermissions.has(a));
};

export const getSearchableMenuItems = (role?: string | null): SearchMenuItem[] => {
	const result: SearchMenuItem[] = [];

	for (const section of MENU_ITEMS) {
		for (const item of section.items) {
			if (item.isTodo) continue;

			if ('url' in item && item.url) {
				if (!checkPermission(item.access, role)) continue;

				result.push({
					id: item.url,
					title: item.title,
					url: item.url,
					description: item.description,
					keywords: item.keywords ?? [],
					sectionLabel: section.label,
					icon: item.icon,
					access: item.access
				});
			}

			if ('subItems' in item && item.subItems) {
				for (const subItem of item.subItems) {
					if (subItem.isTodo) continue;
					if (!checkPermission(subItem.access, role)) continue;

					result.push({
						id: subItem.url,
						title: subItem.title,
						url: subItem.url,
						description: subItem.description,
						keywords: subItem.keywords ?? [],
						sectionLabel: section.label,
						parentTitle: item.title,
						icon: item.icon,
						access: subItem.access
					});
				}
			}
		}
	}

	return result;
};

export const calculateItemScore = (item: SearchMenuItem, rawQuery: string): number => {
	const query = rawQuery.trim().toLowerCase();
	if (!query) return 0;

	const titleLower = item.title.toLowerCase();
	const descLower = item.description?.toLowerCase() ?? '';
	const sectionLower = item.sectionLabel.toLowerCase();
	const parentLower = item.parentTitle?.toLowerCase() ?? '';
	const keywordsLower = item.keywords.map((k) => k.toLowerCase());

	let score = 0;

	if (titleLower === query) {
		score += 120;
	} else if (titleLower.startsWith(query)) {
		score += 80;
	} else if (titleLower.includes(query)) {
		score += 45;
	}

	for (const keyword of keywordsLower) {
		if (keyword === query) {
			score += 60;
			break;
		}
		if (keyword.startsWith(query)) {
			score += 40;
			break;
		}
		if (keyword.includes(query)) {
			score += 25;
			break;
		}
	}

	if (descLower.includes(query)) {
		score += 15;
	}

	if (parentLower.includes(query) || sectionLower.includes(query)) {
		score += 10;
	}

	const tokens = query.split(/\s+/).filter(Boolean);
	if (tokens.length > 1) {
		const allTokensMatch = tokens.every(
			(token) =>
				titleLower.includes(token) ||
				descLower.includes(token) ||
				parentLower.includes(token) ||
				keywordsLower.some((k) => k.includes(token))
		);
		if (allTokensMatch) {
			score += 30;
		}
	}

	return score;
};

export const filterAndGroupMenuItems = (
	items: SearchMenuItem[],
	query: string
): SearchCategoryGroup[] => {
	const trimmed = query.trim();

	if (!trimmed) {
		const groupsMap = new Map<string, SearchMenuItem[]>();
		for (const item of items) {
			const existing = groupsMap.get(item.sectionLabel) ?? [];
			existing.push(item);
			groupsMap.set(item.sectionLabel, existing);
		}

		return Array.from(groupsMap.entries()).map(([sectionLabel, groupItems]) => ({
			sectionLabel,
			items: groupItems
		}));
	}

	const scoredItems = items
		.map((item) => ({ item, score: calculateItemScore(item, trimmed) }))
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
		.map(({ item }) => item);

	const groupsMap = new Map<string, SearchMenuItem[]>();
	for (const item of scoredItems) {
		const existing = groupsMap.get(item.sectionLabel) ?? [];
		existing.push(item);
		groupsMap.set(item.sectionLabel, existing);
	}

	return Array.from(groupsMap.entries()).map(([sectionLabel, groupItems]) => ({
		sectionLabel,
		items: groupItems
	}));
};
