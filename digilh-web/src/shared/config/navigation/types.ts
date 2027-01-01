import type { LucideIcon } from 'lucide-react';

import type { StatementPermission } from '@/features/sistem/auth/auth-access';

export type NavSubItem = {
	title: string;
	url: string;
	description?: string;
	keywords?: string[];
	access?: StatementPermission;
	isTodo?: boolean;
};

export type NavItem =
	| {
			icon?: LucideIcon;
			title: string;
			url: string;
			description?: string;
			keywords?: string[];
			access?: StatementPermission;
			isTodo?: boolean;
	  }
	| {
			icon?: LucideIcon;
			title: string;
			defaultOpen?: boolean;
			description?: string;
			keywords?: string[];
			subItems: NavSubItem[];
			access?: StatementPermission;
			isTodo?: boolean;
	  };
