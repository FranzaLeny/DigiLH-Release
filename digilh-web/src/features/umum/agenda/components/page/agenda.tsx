'use client';

import {
	ArrowLeftIcon,
	BookOpenIcon,
	FileSpreadsheetIcon,
	FilterIcon,
	PrinterIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { usePengujianList } from '@/features/layanan/lab-pengujian/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { SelectPenomoran } from '@/features/umum/penomoran/components/common/field-penomoran';
import { useGetPenomoranList } from '@/features/umum/penomoran/hooks';
import { useGetRegisteredPerjalananDinas } from '@/features/umum/perjalanan-dinas/hooks';
import { SelectSkpd } from '@/features/umum/skpd/components/common/field-skpd';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { DateField } from '@/shared/components/field/date';
import { NumberField } from '@/shared/components/field/number';
import { SelectTahun } from '@/shared/components/field/tahun';
import { Loading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/shadcn/tabs';
import { STATUS } from '@/shared/constants/status';
import { useTahun } from '@/shared/hooks/use-tahun';
import { AGENDA_TAB_ITEMS, SURAT_KELUAR_PATHNAME, SURAT_MASUK_PATHNAME } from '../../constants';
import { useGetSuratKeluarAgenda, useGetSuratMasukAgenda } from '../../hooks';
import type {
	AgendaTabKategori,
	GetSuratKeluarAgendaParams,
	GetSuratMasukAgendaParams
} from '../../types';
import { AgendaReportTable } from '../common/agenda-report-table';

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

	const autoSelectKey = `${activeTab}:${isLhuTab ? '' : selectedSkpdId || ''}:${selectedTahun}`;
	const lastAutoSelectedKeyRef = useRef<string>('');

	const { data: penomoranOptionsData } = useGetPenomoranList(
		{
			limit: 500,
			skpdId: isLhuTab ? undefined : selectedSkpdId || undefined,
			tahun: selectedTahun,
			status: STATUS.ACTIVE,
			kategori: isLhuTab ? 'LHU' : hasPenomoranMulti ? activeTab : undefined
		},
		{
			enabled: Boolean(selectedTahun) && (isLhuTab || (hasPenomoranMulti && Boolean(selectedSkpdId)))
		}
	);

	useEffect(() => {
		if (lastAutoSelectedKeyRef.current === autoSelectKey) return;
		if (!penomoranOptionsData?.items) return;

		lastAutoSelectedKeyRef.current = autoSelectKey;
		const firstId = penomoranOptionsData.items[0]?.id;
		if (!firstId) return;

		if (hasPenomoranMulti) {
			setSelectedPenomoranIds([firstId]);
		} else if (isLhuTab) {
			setSelectedLhuPenomoranId(firstId);
		}
	}, [autoSelectKey, penomoranOptionsData?.items, hasPenomoranMulti, isLhuTab]);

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
			const isSamePenomoran =
				(appliedSuratMasukParams?.penomoranId === undefined && nextPenomoranId === undefined) ||
				(Array.isArray(appliedSuratMasukParams?.penomoranId) &&
					Array.isArray(nextPenomoranId) &&
					appliedSuratMasukParams.penomoranId.length === nextPenomoranId.length &&
					appliedSuratMasukParams.penomoranId.every((id, idx) => id === nextPenomoranId[idx]));

			const isSameParams =
				appliedConfig?.kategori === 'SURAT-MASUK' &&
				appliedSuratMasukParams?.skpdId === nextParams.skpdId &&
				appliedSuratMasukParams?.tahun === nextParams.tahun &&
				appliedSuratMasukParams?.tanggalMulai === nextParams.tanggalMulai &&
				appliedSuratMasukParams?.tanggalAkhir === nextParams.tanggalAkhir &&
				isSamePenomoran;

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
			penomoranId: nextPenomoranId
		};

		const isSamePenomoran =
			(appliedSuratParams?.penomoranId === undefined && nextPenomoranId === undefined) ||
			(Array.isArray(appliedSuratParams?.penomoranId) &&
				Array.isArray(nextPenomoranId) &&
				appliedSuratParams.penomoranId.length === nextPenomoranId.length &&
				appliedSuratParams.penomoranId.every((id, idx) => id === nextPenomoranId[idx]));

		const isSameParams =
			appliedConfig?.kategori === activeTab &&
			appliedSuratParams?.skpdId === nextParams.skpdId &&
			appliedSuratParams?.tahun === nextParams.tahun &&
			isSamePenomoran;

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

	return (
		<>
			{isFetching && <Loading className='absolute z-20' />}

			<section>
				<div className='bg-card mb-6 space-y-4 rounded-md p-5 shadow-sm print:hidden'>
					<div className='flex flex-wrap items-center justify-between gap-4 border-b pb-4'>
						<div className='flex grow items-center gap-3 overflow-hidden md:min-w-sm'>
							<Button
								onClick={() => router.push(isSuratMasukTab ? SURAT_MASUK_PATHNAME : SURAT_KELUAR_PATHNAME)}
								size='sm'
								variant='outline'
							>
								<ArrowLeftIcon className='size-4' />
								Kembali
							</Button>
							<div className='flex max-w-full items-center gap-1.5 overflow-hidden'>
								<BookOpenIcon className='text-primary size-5 shrink-0' />
								<h1 className='text-foreground truncate text-lg font-bold whitespace-nowrap'>
									{activeTabMeta?.title || 'Agenda Surat'}
								</h1>
							</div>
						</div>
						<div className='flex flex-wrap items-center gap-2'>
							<Button
								disabled={!hasAppliedForActiveTab || isFetching || isExporting || activeItemCount === 0}
								onClick={handleExportExcel}
								size='sm'
								variant='outline'
							>
								<FileSpreadsheetIcon className='size-4' />
								Unduh Excel
							</Button>
							<Button
								className='not-sm:flex-1'
								disabled={!hasAppliedForActiveTab || isFetching || activeItemCount === 0}
								onClick={handlePrint}
								size='sm'
							>
								<PrinterIcon className='size-4' />
								Cetak Agenda
							</Button>
						</div>
					</div>

					<Tabs onValueChange={handleTabChange} value={activeTab}>
						<TabsList className='flex h-auto w-full flex-wrap justify-start'>
							{AGENDA_TAB_ITEMS.map((tab) => (
								<TabsTrigger key={tab.value} value={tab.value}>
									{tab.label}
								</TabsTrigger>
							))}
						</TabsList>
					</Tabs>

					<div className='grid grid-cols-1 items-end gap-4 md:grid-cols-2 lg:grid-cols-4'>
						{!isLhuTab && (
							<div className='min-w-0'>
								<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='skpdId'>
									Satuan Kerja (SKPD)
								</label>
								<SelectSkpd
									className='w-full'
									id='skpdId'
									multiple={false}
									onChange={(value) => {
										if (typeof value === 'string' || value === null) {
											setSelectedSkpdId(value);
											setSelectedPenomoranIds([]);
										}
									}}
									params={{
										usedBy: isSuratMasukTab
											? 'surat-masuk'
											: isPerjadinTab
												? 'perjalanan-dinas'
												: 'surat-keluar'
									}}
									required
									value={selectedSkpdId}
								/>
							</div>
						)}

						<div className='min-w-0'>
							<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='tahun'>
								Tahun
							</label>
							<SelectTahun
								className='w-full'
								id='tahun'
								onValueChange={(value) => {
									setSelectedTahun(value || defaultTahun);
									setSelectedPenomoranIds([]);
									setSelectedLhuPenomoranId(null);
								}}
								required
								value={selectedTahun}
							/>
						</div>

						{hasPenomoranMulti && (
							<div className='md:col-span-2'>
								<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='penomoranId'>
									{isSuratMasukTab
										? 'Penomoran Agenda Surat Masuk (Opsional)'
										: 'Jenis Surat / Penomoran Surat (Opsional)'}
								</label>
								<SelectPenomoran<true>
									id='penomoranId'
									label={isSuratMasukTab ? 'Penomoran Agenda Surat Masuk' : 'Jenis Surat / Penomoran Surat'}
									multiple
									onChange={(ids) => {
										setSelectedPenomoranIds(Array.isArray(ids) ? ids : []);
									}}
									params={{
										skpdId: selectedSkpdId || undefined,
										tahun: selectedTahun,
										status: STATUS.ACTIVE,
										kategori: activeTab
									}}
									placeholder={
										isSuratMasukTab
											? 'Semua penomoran surat masuk...'
											: 'Semua jenis surat / penomoran surat...'
									}
									value={selectedPenomoranIds}
								/>
							</div>
						)}

						{isSuratMasukTab && (
							<>
								<DateField
									id='tanggalMulai'
									label='Tgl. Terima Mulai (Opsional)'
									onValueChange={(val) => setTanggalMulai(typeof val === 'string' && val ? val : null)}
									value={tanggalMulai}
								/>
								<DateField
									id='tanggalAkhir'
									label='Tgl. Terima Akhir (Opsional)'
									onValueChange={(val) => setTanggalAkhir(typeof val === 'string' && val ? val : null)}
									value={tanggalAkhir}
								/>
							</>
						)}

						{isLhuTab && (
							<div className='md:col-span-2'>
								<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='lhuPenomoranId'>
									Penomoran Surat LHU (Opsional)
								</label>
								<SelectPenomoran<false>
									id='lhuPenomoranId'
									label='Penomoran Surat LHU'
									multiple={false}
									onChange={(id) => setSelectedLhuPenomoranId(id)}
									params={{ tahun: selectedTahun, status: STATUS.ACTIVE, kategori: 'LHU' }}
									placeholder='Semua penomoran LHU...'
									value={selectedLhuPenomoranId}
								/>
							</div>
						)}

						<div>
							<NumberField
								label={isSuratTab ? 'Nomor Berkas Mulai (Opsional)' : 'Nomor Urut Mulai (Opsional)'}
								onValueChange={(val) => setSelectedNomorMulai(val ?? undefined)}
								placeholder='Contoh: 10'
								value={selectedNomorMulai ?? null}
							/>
						</div>

						<div className='flex justify-end md:col-span-1 lg:col-span-3'>
							<Button onClick={handleFilter}>
								<FilterIcon className='size-4' />
								Tampilkan
							</Button>
						</div>
					</div>
				</div>
			</section>

			<section className='overflow-auto'>
				<div className='print-container print-content-color bg-card [&_tr>*]:border-print size-fit min-w-full not-print:rounded-md not-print:[&_tr>*:first-child]:border-s-0 not-print:[&_tr>*:last-child]:border-e-0'>
					<style>{`
						@media print {
							@page {
								size: landscape;
								margin: 1cm 1cm;
							}
							body {
								background: white !important;
								color: black !important;
								font-family: Arial, sans-serif !important;
							}
							.print-header {
								margin-bottom: 1.5rem !important;
								text-align: center !important;
							}
							.print-table {
								width: 100% !important;
								border-collapse: collapse !important;
								table-layout: fixed !important;
							}
							.print-table th, .print-table td {
								border: 1px solid #000000 !important;
								padding: 5px 5px;
								font-size: 9pt !important;
								line-height: 1.15 !important;
								color: black !important;
								word-break: break-word !important;
								vertical-align: top;
							}
							.print-table th {
								background-color: #f3f4f6 !important;
								font-weight: bold !important;
								text-align: center !important;
								-webkit-print-color-adjust: exact;
								print-color-adjust: exact;
								vertical-align: middle;
							}
						}
					`}</style>

					{hasAppliedForActiveTab ? (
						activeTab === 'PERJALANAN-DINAS' ? (
							<AgendaReportTable
								items={perjadinItems}
								kategori='PERJALANAN-DINAS'
								namaSkpd={activeSkpdData?.nama}
								tahun={appliedPerjadinParams?.tahun || selectedTahun}
							/>
						) : activeTab === 'LHU' ? (
							<AgendaReportTable
								items={lhuItems}
								kategori='LHU'
								tahun={appliedLhuParams?.tahun || selectedTahun}
							/>
						) : activeTab === 'SURAT-MASUK' ? (
							<AgendaReportTable
								items={suratMasukItems}
								kategori='SURAT-MASUK'
								namaSkpd={activeSkpdData?.nama}
								tahun={appliedSuratMasukParams?.tahun || selectedTahun}
							/>
						) : (
							<AgendaReportTable
								items={suratItems}
								kategori={activeTab}
								namaSkpd={activeSkpdData?.nama}
								tahun={appliedSuratParams?.tahun || selectedTahun}
							/>
						)
					) : (
						<div className='flex flex-col items-center justify-center px-4 py-16 text-center'>
							<FilterIcon className='text-muted-foreground/30 mb-4 size-12 animate-pulse' />
							<h3 className='text-muted-foreground mb-1 text-base font-bold'>Filter Belum Diterapkan</h3>
							<p className='text-muted-foreground max-w-sm'>
								Silakan tentukan filter di atas, lalu klik tombol <strong>Tampilkan</strong> untuk memuat{' '}
								{activeTabMeta?.title || 'Agenda Surat'}.
							</p>
						</div>
					)}
				</div>
			</section>
		</>
	);
};
