export const QUERY_KEYS = {
	all: ['keuangan-rak'] as const,
	list: (params?: Record<string, unknown>) => [...QUERY_KEYS.all, 'list', params] as const
};
