export const TITLES = { laporan: 'Laporan RAK' } as const;

export const QUERY_KEYS = {
	all: ['keuangan-rak'] as const,
	list: (params?: Record<string, unknown>) => [...QUERY_KEYS.all, 'list', params] as const,
	formPerencanaan: (params?: Record<string, unknown>) =>
		[...QUERY_KEYS.all, 'form-perencanaan', params] as const
};
