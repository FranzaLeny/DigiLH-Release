import type {
	GetPetaStagingCompareItemsParams,
	GetPetaStagingStatusSummaryParams,
	PetaEntityKey,
	PetaStagingCompareItemsResult,
	PetaStagingStatusSummary
} from '@shared/types/peta-summary';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export type KeuanganMutationFnNames = Extract<
	KeuanganFunctionNames,
	`scrape${string}` | `compare${string}` | `sync${string}`
>;

export const petaMutationEntityMap: Record<KeuanganMutationFnNames, PetaEntityKey> = {
	scrapeBlSubGiat: 'blSubGiat',
	compareBlSubGiat: 'blSubGiat',
	scrapeJadwalPeta: 'jadwal',
	compareJadwalPeta: 'jadwal',
	syncJadwalPeta: 'jadwal',
	scrapeRakPeta: 'rak',
	compareRak: 'rak',
	syncRak: 'rak',
	scrapeSkpdPeta: 'skpd',
	compareSkpdPeta: 'skpd',
	syncSkpdPeta: 'skpd',
	scrapeSpjPeta: 'spj',
	compareSpj: 'spj',
	syncSpj: 'spj'
};

export function useKeuanganMutation<S extends KeuanganMutationFnNames>(fnName: S) {
	const queryClient = useQueryClient();

	return useMutation<
		ReturnType<KeuanganServices[S]> & { error?: string },
		Error,
		Parameters<KeuanganServices[S]>[0]
	>({
		mutationFn: async (payload: Parameters<KeuanganServices[S]>[0]) => {
			const res = await window.electronIPC.keuService(fnName, payload);
			if (res.error) throw new Error(res.error);
			return res;
		},
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ['peta-staging-status'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['peta-compare-items'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['jadwal-peta-staging'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['skpd-peta-staging'], refetchType: 'all' })
			]);
		}
	});
}

export function usePetaStatusCount(
	params: GetPetaStagingStatusSummaryParams,
	enabled: boolean = true
) {
	return useQuery<PetaStagingStatusSummary>({
		queryKey: ['peta-staging-status', params],
		queryFn: async () => {
			const res = await window.electronIPC.keuService('getPetaStagingStatusSummary', params);
			if ('error' in res && res.error) throw new Error(res.error);
			return {
				total: res.total,
				newCount: res.newCount,
				updatedCount: res.updatedCount,
				syncedCount: res.syncedCount
			};
		},
		enabled
	});
}

export function usePetaCompareItems(
	params: GetPetaStagingCompareItemsParams,
	enabled: boolean = true
) {
	return useQuery<PetaStagingCompareItemsResult>({
		queryKey: ['peta-compare-items', params],
		queryFn: async () => {
			const res = await window.electronIPC.keuService('getPetaStagingCompareItems', params);
			if ('error' in res && res.error) throw new Error(res.error);
			return { items: res.items, summary: res.summary };
		},
		enabled
	});
}

export const usePetaMutation = useKeuanganMutation;
