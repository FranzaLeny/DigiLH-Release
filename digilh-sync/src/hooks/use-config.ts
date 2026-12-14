import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from './query-keys';

export function useConfigQuery(key: string) {
	return useQuery({
		queryKey: queryKeys.config.key(key),
		queryFn: async () => {
			const res = await window.electronIPC.configService('getConfig', { key });
			if ('error' in res && res.error) throw new Error(res.error);
			return res.value;
		}
	});
}

export function useUpdateConfigMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (params: { key: string; value: string }) => {
			const res = await window.electronIPC.configService('setConfig', params);
			if ('error' in res && res.error) throw new Error(res.error);
			return res;
		},
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({ queryKey: queryKeys.config.key(variables.key) });
		}
	});
}

export function useActiveTahunQuery() {
	return useQuery({
		queryKey: queryKeys.config.activeTahun(),
		queryFn: async () => {
			const res = await window.electronIPC.configService('getConfig', { key: 'active_tahun' });
			if ('error' in res && res.error) throw new Error(res.error);
			const saved = res.value;
			return saved ? parseInt(saved, 10) : new Date().getFullYear();
		}
	});
}
