import {
	ArrowLeftIcon,
	BookOpenIcon,
	FileSpreadsheetIcon,
	FilterIcon,
	PrinterIcon
} from 'lucide-react';

import { SelectPenomoran } from '@/features/umum/penomoran/components/common/field-penomoran';
import { SelectSkpd } from '@/features/umum/skpd/components/common/field-skpd';
import { NumberField } from '@/shared/components/field/number';
import { SelectTahun } from '@/shared/components/field/tahun';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { STATUS } from '@/shared/constants/status';
import { AGENDA_TAB_ITEMS } from '../../constants';
import type { AgendaTabKategori } from '../../types';

type AgendaFilterToolbarProps = {
	activeTab: AgendaTabKategori;
	activeTabTitle: string;
	defaultTahun: number;
	selectedSkpdId: string | null;
	selectedTahun: number;
	selectedPenomoranIds: string[];
	selectedLhuPenomoranId: string | null;
	selectedNomorMulai: number | undefined;
	hasAppliedForActiveTab: boolean;
	isFetching: boolean;
	isExporting: boolean;
	activeItemCount: number;
	isSuratTab: boolean;
	isSuratMasukTab: boolean;
	isPerjadinTab: boolean;
	isLhuTab: boolean;
	hasPenomoranMulti: boolean;
	onBack: () => void;
	onExportExcel: () => void;
	onPrint: () => void;
	onTabChange: (tab: string) => void;
	onSkpdChange: (skpdId: string | null) => void;
	onTahunChange: (tahun: number) => void;
	onPenomoranIdsChange: (ids: string[]) => void;
	onLhuPenomoranIdChange: (id: string | null) => void;
	onNomorMulaiChange: (nomor: number | undefined) => void;
	onFilter: () => void;
};

export const AgendaFilterToolbar = ({
	activeTab,
	activeTabTitle,
	defaultTahun,
	selectedSkpdId,
	selectedTahun,
	selectedPenomoranIds,
	selectedLhuPenomoranId,
	selectedNomorMulai,
	hasAppliedForActiveTab,
	isFetching,
	isExporting,
	activeItemCount,
	isSuratTab,
	isSuratMasukTab,
	isPerjadinTab,
	isLhuTab,
	hasPenomoranMulti,
	onBack,
	onExportExcel,
	onPrint,
	onTabChange,
	onSkpdChange,
	onTahunChange,
	onPenomoranIdsChange,
	onLhuPenomoranIdChange,
	onNomorMulaiChange,
	onFilter
}: AgendaFilterToolbarProps) => {
	return (
		<section>
			<div className='bg-card mb-6 space-y-4 rounded-md p-5 shadow-sm print:hidden'>
				<div className='flex flex-wrap items-center justify-between gap-4 border-b pb-4'>
					<div className='flex max-w-full items-center gap-1.5 overflow-hidden'>
						<BookOpenIcon className='text-primary size-5 shrink-0' />
						<h1 className='text-foreground truncate text-lg font-bold whitespace-nowrap'>
							{activeTabTitle}
						</h1>
					</div>
					<div className='flex flex-wrap items-center gap-2'>
						<Button onClick={onBack} size='sm' variant='destructive'>
							<ArrowLeftIcon className='size-4' />
							Kembali
						</Button>
						<Button
							disabled={!hasAppliedForActiveTab || isFetching || isExporting || activeItemCount === 0}
							onClick={onExportExcel}
							size='sm'
							variant='outline'
						>
							<FileSpreadsheetIcon className='size-4' />
							Unduh Excel
						</Button>
						<Button
							className='not-sm:flex-1'
							disabled={!hasAppliedForActiveTab || isFetching || activeItemCount === 0}
							onClick={onPrint}
							size='sm'
						>
							<PrinterIcon className='size-4' />
							Cetak Agenda
						</Button>
					</div>
				</div>

				<Tabs onValueChange={onTabChange} value={activeTab}>
					<TabsList className='w-full'>
						{AGENDA_TAB_ITEMS.map((tab) => (
							<TabsTrigger key={tab.value} value={tab.value}>
								{tab.label}
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>

				<div className='flex flex-wrap items-end gap-4'>
					{!isLhuTab && (
						<div className='min-w-56 flex-1 sm:max-w-xs'>
							<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='skpdId'>
								Satuan Kerja (SKPD)
							</label>
							<SelectSkpd
								className='w-full'
								id='skpdId'
								multiple={false}
								onChange={(value) => {
									if (typeof value === 'string' || value === null) {
										onSkpdChange(value);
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

					<div className='min-w-28 flex-1 sm:max-w-36'>
						<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='tahun'>
							Tahun
						</label>
						<SelectTahun
							className='w-full'
							id='tahun'
							onValueChange={(value) => {
								onTahunChange(value || defaultTahun);
							}}
							required
							value={selectedTahun}
						/>
					</div>

					{hasPenomoranMulti && (
						<div className='min-w-64 flex-1 sm:max-w-md'>
							<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='penomoranId'>
								Penomoran
							</label>
							<SelectPenomoran<true>
								id='penomoranId'
								label={isSuratMasukTab ? 'Penomoran Agenda Surat Masuk' : 'Jenis Surat / Penomoran Surat'}
								multiple
								onChange={(ids) => {
									onPenomoranIdsChange(Array.isArray(ids) ? ids : []);
								}}
								params={{
									skpdId: selectedSkpdId || undefined,
									tahun: selectedTahun,
									status: STATUS.ACTIVE,
									kategori: activeTab === 'PERJALANAN-DINAS' ? undefined : activeTab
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

					{/* {isSuratMasukTab && (
							<>
								<div className='min-w-44 flex-1 sm:max-w-52'>
									<DateField
										id='tanggalMulai'
										label='Tgl. Terima Mulai (Opsional)'
										onValueChange={(val) => setTanggalMulai(typeof val === 'string' && val ? val : null)}
										value={tanggalMulai}
									/>
								</div>
								<div className='min-w-44 flex-1 sm:max-w-52'>
									<DateField
										id='tanggalAkhir'
										label='Tgl. Terima Akhir (Opsional)'
										onValueChange={(val) => setTanggalAkhir(typeof val === 'string' && val ? val : null)}
										value={tanggalAkhir}
									/>
								</div>
							</>
						)} */}

					{isLhuTab && (
						<div className='min-w-64 flex-1 sm:max-w-md'>
							<label className='text-muted-foreground block pb-1.5 font-medium' htmlFor='lhuPenomoranId'>
								Penomoran Surat LHU (Opsional)
							</label>
							<SelectPenomoran<false>
								id='lhuPenomoranId'
								label='Penomoran Surat LHU'
								multiple={false}
								onChange={(id) => onLhuPenomoranIdChange(id)}
								params={{ tahun: selectedTahun, status: STATUS.ACTIVE, kategori: 'LHU' }}
								placeholder='Semua penomoran LHU...'
								value={selectedLhuPenomoranId}
							/>
						</div>
					)}

					<div className='min-w-44 flex-1 sm:max-w-56'>
						<NumberField
							label={isSuratTab ? 'Nomor Berkas Mulai (Opsional)' : 'Nomor Urut Mulai (Opsional)'}
							onValueChange={(val) => onNomorMulaiChange(val ?? undefined)}
							placeholder='Contoh: 10'
							value={selectedNomorMulai ?? null}
						/>
					</div>

					<div className='ml-auto flex w-full justify-end sm:w-auto'>
						<Button onClick={onFilter}>
							<FilterIcon className='size-4' />
							Tampilkan
						</Button>
					</div>
				</div>
			</div>
		</section>
	);
};
