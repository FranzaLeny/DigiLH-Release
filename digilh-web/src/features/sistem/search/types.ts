import type { LucideIcon } from 'lucide-react';

import type { StatementPermission } from '@/features/sistem/auth/auth-access';

export type SearchMenuItem = {
	id: string;
	title: string;
	url: string;
	description?: string;
	keywords: string[];
	sectionLabel: string;
	parentTitle?: string;
	icon?: LucideIcon;
	access?: StatementPermission;
};

export type SearchCategoryGroup = { sectionLabel: string; items: SearchMenuItem[] };

export type RecentSearchItem = {
	id: string;
	title: string;
	url: string;
	sectionLabel: string;
	timestamp: number;
};
