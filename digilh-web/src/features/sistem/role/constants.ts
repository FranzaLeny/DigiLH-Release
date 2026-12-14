export const QUERY_KEYS = {
	all: ['role'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const
} as const;
