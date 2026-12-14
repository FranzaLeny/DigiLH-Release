export const queryKeys = {
	config: {
		all: ['config'] as const,
		key: (key: string) => [...queryKeys.config.all, key] as const,
		activeTahun: () => queryKeys.config.key('active_tahun')
	},
	sipdRi: {
		all: ['sipd-ri'] as const,
		jadwalOptions: (tahun: number) => [...queryKeys.sipdRi.all, 'jadwal-options', tahun] as const,
		staging: (moduleKey: string, tahun: number, cursor?: number | null) =>
			[...queryKeys.sipdRi.all, 'staging', moduleKey, tahun, cursor] as const,
		mutationKey: (moduleKey: string) => [...queryKeys.sipdRi.all, 'mutation', moduleKey] as const
	},
	sipdPeta: {
		all: ['sipd-peta'] as const,
		// jadwal: (tahun: number) => [...queryKeys.sipdPeta.all, 'jadwal', tahun] as const,
		blSubGiat: (tahun: number) => [...queryKeys.sipdPeta.all, 'bl-sub-giat', tahun] as const,
		rak: (tahun: number, jadwalId?: number) =>
			[...queryKeys.sipdPeta.all, 'rak', tahun, jadwalId] as const,
		spj: (tahun: number, jadwalId?: number) =>
			[...queryKeys.sipdPeta.all, 'spj', tahun, jadwalId] as const
	}
};
