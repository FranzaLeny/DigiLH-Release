'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { usePengujianList } from '@/features/layanan/lab-pengujian/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetRegisteredPerjalananDinas } from '@/features/umum/perjalanan-dinas/hooks';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { Loading } from '@/shared/components/ui/loading';
import { STATUS } from '@/shared/constants/status';
import { useTahun } from '@/shared/hooks/use-tahun';
import {
	AGENDA_TAB_ITEMS,
	PERJALANAN_DINAS_PATHNAME,
	SURAT_KELUAR_PATHNAME,
	SURAT_MASUK_PATHNAME
} from '../../constants';
import { useGetSuratKeluarAgenda, useGetSuratMasukAgenda } from '../../hooks';
import type {
	AgendaTabKategori,
	GetSuratKeluarAgendaParams,
	GetSuratMasukAgendaParams
} from '../../types';
import { AgendaFilterToolbar } from '../common/agenda-filter-toolbar';
import { AgendaPrintArea } from '../common/agenda-print-area';

const isSameStringArray = (a?: string | string[], b?: string[]): boolean => {
	if (a === undefined && b === undefined) return true;
	if (!Array.isArray(a) || !Array.isArray(b)) return false;
	return a.length === b.length && a.every((id, idx) => id === b[idx]);
};

type AppliedSuratParams = {
	kategori: 'SURAT-KELUAR' | 'SURAT-KEPUTUSAN';
	params: GetSuratKeluarAgendaParams;
};

type AppliedSuratMasukParams = { kategori: 'SURAT-MASUK'; params: GetSuratMasukAgendaParams };

type AppliedPerjadinParams = {
	kategori: 'PERJALANAN-DINAS';
	params: { skpdId: string; tahun: number; nomorUrut?: number };
};

type AppliedLhuParams = { kategori: 'LHU'; params: { tahun: number; penomoranId?: string } };

type AppliedConfig =
	AppliedSuratParams | AppliedSuratMasukParams | AppliedPerjadinParams | AppliedLhuParams;

export const AgendaReportPage = () => {
	const router = useRouter();
	const { pegawai, isFetchingPegawai } = useSessionContext();
	const { tahun: defaultTahun } = useTahun();

	const { data: skpdDefault } = useGetSkpdDetail('default', {
		enabled: !pegawai?.skpdId && !isFetchingPegawai
	});

	const [activeTab, setActiveTab] = useState<AgendaTabKategori>('SURAT-KELUAR');
	const [selectedSkpdId, setSelectedSkpdId] = useState<string | null>(null);
	const [selectedTahun, setSelectedTahun] = useState<number>(defaultTahun);
	const [selectedPenomoranIds, setSelectedPenomoranIds] = useState<string[]>([]);
	const [selectedLhuPenomoranId, setSelectedLhuPenomoranId] = useState<string | null>(null);
	const [selectedNomorMulai, setSelectedNomorMulai] = useState<number | undefined>(undefined);
	const [tanggalMulai, setTanggalMulai] = useState<string | null>(null);
	const [tanggalAkhir, setTanggalAkhir] = useState<string | null>(null);
	const [isExporting, setIsExporting] = useState(false);

	const [appliedConfig, setAppliedConfig] = useState<AppliedConfig | null>(null);

	useEffect(() => {
		const tabParam = new URLSearchParams(window.location.search).get('tab');
		if (tabParam && AGENDA_TAB_ITEMS.some((t) => t.value === tabParam)) {
			setActiveTab(tabParam as AgendaTabKategori);
		}
	}, []);

	useEffect(() => {
		if (pegawai?.skpdId) {
			setSelectedSkpdId(pegawai.skpdId);
		} else if (skpdDefault?.id) {
			setSelectedSkpdId(skpdDefault.id);
		}
	}, [pegawai?.skpdId, skpdDefault?.id]);

	useEffect(() => {
		if (defaultTahun) {
			setSelectedTahun(defaultTahun);
		}
	}, [defaultTahun]);

	const isSuratTab = activeTab === 'SURAT-KELUAR' || activeTab === 'SURAT-KEPUTUSAN';
	const isSuratMasukTab = activeTab === 'SURAT-MASUK';
	const isPerjadinTab = activeTab === 'PERJALANAN-DINAS';
	const isLhuTab = activeTab === 'LHU';
	const hasPenomoranMulti = isSuratTab || isSuratMasukTab;

	const appliedSuratParams =
		appliedConfig?.kategori === 'SURAT-KELUAR' || appliedConfig?.kategori === 'SURAT-KEPUTUSAN'
			? appliedConfig.params
			: null;

	const appliedSuratMasukParams =
		appliedConfig?.kategori === 'SURAT-MASUK' ? appliedConfig.params : null;

	const appliedPerjadinParams =
		appliedConfig?.kategori === 'PERJALANAN-DINAS' ? appliedConfig.params : null;

	const appliedLhuParams = appliedConfig?.kategori === 'LHU' ? appliedConfig.params : null;

	const {
		data: suratData,
		isFetching: isFetchingSurat,
		refetch: refetchSurat
	} = useGetSuratKeluarAgenda(appliedSuratParams || { skpdId: '', tahun: 0 }, {
		enabled: !!appliedSuratParams && isSuratTab
	});

	const {
		data: suratMasukData,
		isFetching: isFetchingSuratMasuk,
		refetch: refetchSuratMasuk
	} = useGetSuratMasukAgenda(appliedSuratMasukParams || { skpdId: '', tahun: 0 }, {
		enabled: !!appliedSuratMasukParams && isSuratMasukTab
	});

	const {
		data: perjadinData,
		isFetching: isFetchingPerjadin,
		refetch: refetchPerjadin
	} = useGetRegisteredPerjalananDinas(appliedPerjadinParams || { skpdId: '', tahun: 0 }, {
		enabled: !!appliedPerjadinParams && isPerjadinTab
	});

	const {
		data: lhuData,
		isFetching: isFetchingLhu,
		refetch: refetchLhu
	} = usePengujianList(
		{
			status: STATUS.REGISTERED,
			tahun: appliedLhuParams?.tahun ?? selectedTahun,
			penomoranId: appliedLhuParams?.penomoranId,
			limit: 1000,
			sort: ['tanggal', 'nomorUrut']
		},
		{ enabled: !!appliedLhuParams && isLhuTab }
	);

	const activeSkpdId =
		appliedSuratParams?.skpdId ||
		appliedSuratMasukParams?.skpdId ||
		appliedPerjadinParams?.skpdId ||
		selectedSkpdId ||
		'default';
	const { data: activeSkpdData } = useGetSkpdDetail(activeSkpdId, {
		enabled: !isLhuTab && Boolean(appliedConfig) && activeSkpdId !== 'default'
	});

	const suratItems = useMemo(() => {
		const raw = suratData?.items || [];
		if (selectedNomorMulai === undefined) return raw;
		return raw.filter((item) => item.nomorBerkas >= selectedNomorMulai);
	}, [suratData?.items, selectedNomorMulai]);

	const suratMasukItems = useMemo(() => {
		const raw = suratMasukData?.items || [];
		if (selectedNomorMulai === undefined) return raw;
		return raw.filter((item) => item.noUrut >= selectedNomorMulai);
	}, [suratMasukData?.items, selectedNomorMulai]);

	const perjadinItems = perjadinData?.items || [];

	const lhuItems = useMemo(() => {
		const raw = lhuData?.items || [];
		if (selectedNomorMulai === undefined) return raw;
		return raw.filter((item) => (item.nomorUrut ?? 0) >= selectedNomorMulai);
	}, [lhuData?.items, selectedNomorMulai]);

	const isFetching = isFetchingSurat || isFetchingSuratMasuk || isFetchingPerjadin || isFetchingLhu;
	const hasAppliedForActiveTab = appliedConfig?.kategori === activeTab;
	const activeItemCount = isPerjadinTab
		? perjadinItems.length
		: isLhuTab
			? lhuItems.length
			: isSuratMasukTab
				? suratMasukItems.length
				: suratItems.length;

	const handleTabChange = (nextTab: string) => {
		const next = nextTab as AgendaTabKategori;
		setActiveTab(next);
		setSelectedPenomoranIds([]);
		setSelectedLhuPenomoranId(null);
		setSelectedNomorMulai(undefined);
		setTanggalMulai(null);
		setTanggalAkhir(null);
		setAppliedConfig(null);
	};

	const handleFilter = () => {
		if (!isLhuTab && !selectedSkpdId) {
			toast.error('Gagal', { description: 'Pilih SKPD terlebih dahulu' });
			return;
		}

		if (activeTab === 'PERJALANAN-DINAS') {
			const nextParams = {
				skpdId: selectedSkpdId as string,
				tahun: selectedTahun,
				nomorUrut: selectedNomorMulai
			};
			const isSame =
				appliedConfig?.kategori === 'PERJALANAN-DINAS' &&
				appliedConfig.params.skpdId === nextParams.skpdId &&
				appliedConfig.params.tahun === nextParams.tahun &&
				appliedConfig.params.nomorUrut === nextParams.nomorUrut;

			if (isSame) {
				void refetchPerjadin();
				return;
			}
			setAppliedConfig({ kategori: 'PERJALANAN-DINAS', params: nextParams });
			return;
		}

		if (activeTab === 'LHU') {
			const nextParams = { tahun: selectedTahun, penomoranId: selectedLhuPenomoranId || undefined };
			const isSame =
				appliedConfig?.kategori === 'LHU' &&
				appliedConfig.params.tahun === nextParams.tahun &&
				appliedConfig.params.penomoranId === nextParams.penomoranId;

			if (isSame) {
				void refetchLhu();
				return;
			}
			setAppliedConfig({ kategori: 'LHU', params: nextParams });
			return;
		}

		if (activeTab === 'SURAT-MASUK') {
			if (tanggalMulai && tanggalAkhir && tanggalMulai > tanggalAkhir) {
				toast.error('Gagal', {
					description: 'Tanggal terima mulai tidak boleh melebihi tanggal akhir'
				});
				return;
			}
			const nextPenomoranId = selectedPenomoranIds.length > 0 ? selectedPenomoranIds : undefined;
			const nextParams: GetSuratMasukAgendaParams = {
				skpdId: selectedSkpdId as string,
				tahun: selectedTahun,
				penomoranId: nextPenomoranId,
				tanggalMulai: tanggalMulai || undefined,
				tanggalAkhir: tanggalAkhir || undefined
			};
			const isSameParams =
				appliedConfig?.kategori === 'SURAT-MASUK' &&
				appliedSuratMasukParams?.skpdId === nextParams.skpdId &&
				appliedSuratMasukParams?.tahun === nextParams.tahun &&
				appliedSuratMasukParams?.tanggalMulai === nextParams.tanggalMulai &&
				appliedSuratMasukParams?.tanggalAkhir === nextParams.tanggalAkhir &&
				isSameStringArray(appliedSuratMasukParams?.penomoranId, nextPenomoranId);

			if (isSameParams) {
				void refetchSuratMasuk();
				return;
			}
			setAppliedConfig({ kategori: 'SURAT-MASUK', params: nextParams });
			return;
		}

		const nextPenomoranId = selectedPenomoranIds.length > 0 ? selectedPenomoranIds : undefined;
		const nextParams: GetSuratKeluarAgendaParams = {
			skpdId: selectedSkpdId as string,
			tahun: selectedTahun,
			penomoranId: nextPenomoranId,
			kategori: activeTab
		};
		const isSameParams =
			appliedConfig?.kategori === activeTab &&
			appliedSuratParams?.skpdId === nextParams.skpdId &&
			appliedSuratParams?.tahun === nextParams.tahun &&
			appliedSuratParams?.kategori === nextParams.kategori &&
			isSameStringArray(appliedSuratParams?.penomoranId, nextPenomoranId);

		if (isSameParams) {
			void refetchSurat();
			return;
		}
		setAppliedConfig({ kategori: activeTab, params: nextParams });
	};

	const handlePrint = () => {
		const tabMeta = AGENDA_TAB_ITEMS.find((t) => t.value === activeTab);
		const originalTitle = document.title;
		document.title = `${tabMeta?.title || 'Agenda Surat'} - ${activeSkpdData?.nama || ''} - ${selectedTahun}`;
		window.print();
		document.title = originalTitle;
	};

	const handleExportExcel = async () => {
		if (!hasAppliedForActiveTab || activeItemCount === 0) return;
		setIsExporting(true);
		try {
			if (activeTab === 'PERJALANAN-DINAS') {
				const { exportAgendaPerjalananDinasToExcel } = await import('../../excel-service');
				await exportAgendaPerjalananDinasToExcel({
					items: perjadinItems,
					namaSkpd: activeSkpdData?.nama,
					tahun: appliedPerjadinParams?.tahun || selectedTahun
				});
			} else if (activeTab === 'LHU') {
				const { exportAgendaLhuToExcel } = await import('../../excel-service');
				await exportAgendaLhuToExcel({
					items: lhuItems,
					tahun: appliedLhuParams?.tahun || selectedTahun
				});
			} else if (activeTab === 'SURAT-MASUK') {
				const { exportAgendaSuratMasukToExcel } = await import('../../excel-service');
				await exportAgendaSuratMasukToExcel({
					items: suratMasukItems,
					namaSkpd: activeSkpdData?.nama,
					tahun: appliedSuratMasukParams?.tahun || selectedTahun
				});
			} else {
				const { exportAgendaSuratKeluarToExcel } = await import('../../excel-service');
				await exportAgendaSuratKeluarToExcel({
					items: suratItems,
					namaSkpd: activeSkpdData?.nama,
					tahun: appliedSuratParams?.tahun || selectedTahun,
					isSk: activeTab === 'SURAT-KEPUTUSAN'
				});
			}
		} catch {
			toast.error('Gagal', { description: 'Terjadi kesalahan saat mengekspor file Excel' });
		} finally {
			setIsExporting(false);
		}
	};

	const activeTabMeta = AGENDA_TAB_ITEMS.find((t) => t.value === activeTab);

	const activeTabTitle = activeTabMeta?.title || 'Agenda Surat';
	const printTahun =
		activeTab === 'PERJALANAN-DINAS'
			? appliedPerjadinParams?.tahun || selectedTahun
			: activeTab === 'LHU'
				? appliedLhuParams?.tahun || selectedTahun
				: activeTab === 'SURAT-MASUK'
					? appliedSuratMasukParams?.tahun || selectedTahun
					: appliedSuratParams?.tahun || selectedTahun;

	return (
		<>
			{isFetching && <Loading className='absolute z-20' />}

			<AgendaFilterToolbar
				activeItemCount={activeItemCount}
				activeTab={activeTab}
				activeTabTitle={activeTabTitle}
				defaultTahun={defaultTahun}
				hasAppliedForActiveTab={hasAppliedForActiveTab}
				hasPenomoranMulti={hasPenomoranMulti}
				isExporting={isExporting}
				isFetching={isFetching}
				isLhuTab={isLhuTab}
				isPerjadinTab={isPerjadinTab}
				isSuratMasukTab={isSuratMasukTab}
				isSuratTab={isSuratTab}
				onBack={() =>
					router.push(
						isSuratMasukTab
							? SURAT_MASUK_PATHNAME
							: isPerjadinTab
								? PERJALANAN_DINAS_PATHNAME
								: SURAT_KELUAR_PATHNAME
					)
				}
				onExportExcel={handleExportExcel}
				onFilter={handleFilter}
				onLhuPenomoranIdChange={setSelectedLhuPenomoranId}
				onNomorMulaiChange={setSelectedNomorMulai}
				onPenomoranIdsChange={setSelectedPenomoranIds}
				onPrint={handlePrint}
				onSkpdChange={(value) => {
					setSelectedSkpdId(value);
					setSelectedPenomoranIds([]);
				}}
				onTabChange={handleTabChange}
				onTahunChange={(value) => {
					setSelectedTahun(value);
					setSelectedPenomoranIds([]);
					setSelectedLhuPenomoranId(null);
				}}
				selectedLhuPenomoranId={selectedLhuPenomoranId}
				selectedNomorMulai={selectedNomorMulai}
				selectedPenomoranIds={selectedPenomoranIds}
				selectedSkpdId={selectedSkpdId}
				selectedTahun={selectedTahun}
			/>

			<AgendaPrintArea
				activeTab={activeTab}
				activeTabTitle={activeTabTitle}
				hasAppliedForActiveTab={hasAppliedForActiveTab}
				lhuItems={lhuItems}
				namaSkpd={activeSkpdData?.nama}
				perjadinItems={perjadinItems}
				suratItems={suratItems}
				suratMasukItems={suratMasukItems}
				tahun={printTahun}
			/>
		</>
	);
};
