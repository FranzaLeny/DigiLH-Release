import type {
	GetStagingCompareItemsParams,
	GetStagingStatusSummaryParams,
	PerencanaanEntityKey,
	StagingCompareItemsResult,
	StagingStatusSummary
} from '@shared/types/perencanaan-summary';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export type PerencanaanMutationFnNames = Extract<
	PerencanaanFunctionNames,
	`scrape${string}` | `compare${string}` | `sync${string}`
>;

export const mutationEntityMap: Record<PerencanaanMutationFnNames, PerencanaanEntityKey> = {
	// Akun
	scrapeAkun: 'akun',
	compareAkun: 'akun',
	syncAkun: 'akun',

	// Skpd
	scrapeSkpd: 'skpd',
	compareSkpd: 'skpd',
	syncSkpd: 'skpd',

	// Urusan
	scrapeUrusan: 'urusan',
	compareUrusan: 'urusan',

	// Bidang Urusan
	scrapeBidangUrusan: 'bidangUrusan',
	compareBidangUrusan: 'bidangUrusan',
	syncBidangUrusan: 'bidangUrusan',

	// Daerah
	scrapeDaerah: 'daerah',
	compareDaerah: 'daerah',
	syncDaerah: 'daerah',

	// Jadwal
	scrapeJadwal: 'jadwal',
	compareJadwal: 'jadwal',
	syncJadwal: 'jadwal',

	// Tahapan
	scrapeTahapan: 'tahapan',
	compareTahapan: 'tahapan',
	syncTahapan: 'tahapan',

	// Satuan
	scrapeSatuan: 'satuan',
	compareSatuan: 'satuan',
	syncSatuan: 'satuan',

	// Standar Harga
	scrapeStandarHarga: 'standarHarga',
	compareStandarHarga: 'standarHarga',
	syncStandarHarga: 'standarHarga',

	// Sumber Dana
	scrapeSumberDana: 'sumberDana',
	compareSumberDana: 'sumberDana',
	syncSumberDana: 'sumberDana',

	// RKA SKPD
	scrapeRkaSkpd: 'rkaSkpd',
	compareRkaSkpd: 'rkaSkpd',
	syncRkaSkpd: 'rkaSkpd',

	// RKA Kegiatan
	scrapeRkaGiat: 'rkaGiat',
	compareRkaGiat: 'rkaGiat',
	syncRkaGiat: 'rkaGiat',

	scrapeRkaGiatCapaian: 'rkaGiatCapaian',
	compareRkaGiatCapaian: 'rkaGiatCapaian',
	syncRkaGiatCapaian: 'rkaGiatCapaian',

	scrapeRkaGiatOutput: 'rkaGiatOutput',
	compareRkaGiatOutput: 'rkaGiatOutput',
	syncRkaGiatOutput: 'rkaGiatOutput',

	scrapeRkaGiatHasil: 'rkaGiatHasil',
	compareRkaGiatHasil: 'rkaGiatHasil',
	syncRkaGiatHasil: 'rkaGiatHasil',

	// RKA Pendapatan
	scrapeRkaPendapatan: 'rkaPendapatan',
	compareRkaPendapatan: 'rkaPendapatan',
	syncRkaPendapatan: 'rkaPendapatan',

	// RKA Sub Kegiatan
	scrapeRkaSubGiat: 'rkaSubGiatAktif',
	scrapeRkaSubGiatAktif: 'rkaSubGiatAktif',
	compareRkaSubGiatAktif: 'rkaSubGiatAktif',
	syncRkaSubGiatAktif: 'rkaSubGiatAktif',

	scrapeRkaSubGiatDana: 'rkaSubGiatDana',
	compareRkaSubGiatDana: 'rkaSubGiatDana',
	syncRkaSubGiatDana: 'rkaSubGiatDana',

	scrapeRkaSubGiatKetRinci: 'rkaSubGiatKetRinci',
	compareRkaSubGiatKetRinci: 'rkaSubGiatKetRinci',
	syncRkaSubGiatKetRinci: 'rkaSubGiatKetRinci',

	scrapeRkaSubGiatLabel: 'rkaSubGiatLabel',
	compareRkaSubGiatLabel: 'rkaSubGiatLabel',
	syncRkaSubGiatLabel: 'rkaSubGiatLabel',

	scrapeRkaSubGiatLokasi: 'rkaSubGiatLokasi',
	compareRkaSubGiatLokasi: 'rkaSubGiatLokasi',
	syncRkaSubGiatLokasi: 'rkaSubGiatLokasi',

	scrapeRkaSubGiatOutput: 'rkaSubGiatOutput',
	compareRkaSubGiatOutput: 'rkaSubGiatOutput',
	syncRkaSubGiatOutput: 'rkaSubGiatOutput',

	scrapeRkaSubGiatSubsRinci: 'rkaSubGiatSubsRinci',
	compareRkaSubGiatSubsRinci: 'rkaSubGiatSubsRinci',
	syncRkaSubGiatSubsRinci: 'rkaSubGiatSubsRinci',

	scrapeRkaSubGiatTag: 'rkaSubGiatTag',
	compareRkaSubGiatTag: 'rkaSubGiatTag',
	syncRkaSubGiatTag: 'rkaSubGiatTag',

	// RKA Rincian
	scrapeRkaRinci: 'rkaRinci',
	compareRkaRinci: 'rkaRinci',
	syncRkaRinci: 'rkaRinci',

	// RKA Pembiayaan
	scrapeRkaPembiayaan: 'rkaPembiayaan',
	compareRkaPembiayaan: 'rkaPembiayaan',
	syncRkaPembiayaan: 'rkaPembiayaan'
};

export function useRencanaMutation<S extends PerencanaanMutationFnNames>(fnName: S) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (payload: Parameters<PerencanaanServices[S]>[0]) => {
			const res = await window.electronIPC.rencService(fnName, payload);
			if (res.error) throw new Error(res.error);
			return res;
		},
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ['staging-status'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['compare-items'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['jadwal-ri-staging'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['skpd-staging'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['skpd-rka-staging'], refetchType: 'all' }),
				queryClient.invalidateQueries({ queryKey: ['sub-giat-rka-staging'], refetchType: 'all' })
			]);
		}
	});
}

export function useRencanaStatusCount(
	params: GetStagingStatusSummaryParams,
	enabled: boolean = true
) {
	return useQuery<StagingStatusSummary>({
		queryKey: ['staging-status', params],
		queryFn: async () => {
			const res = await window.electronIPC.rencService('getStagingStatusSummary', params);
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

export function useRencanaCompareItems(
	params: GetStagingCompareItemsParams,
	enabled: boolean = true
) {
	return useQuery<StagingCompareItemsResult>({
		queryKey: ['compare-items', params],
		queryFn: async () => {
			const res = await window.electronIPC.rencService('getStagingCompareItems', params);
			if ('error' in res && res.error) throw new Error(res.error);
			return { items: res.items, summary: res.summary };
		},
		enabled
	});
}
