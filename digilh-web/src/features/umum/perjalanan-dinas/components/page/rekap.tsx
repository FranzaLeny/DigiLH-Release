'use client';

import type { DateRange } from '@daypicker/react';
import { ArrowLeftIcon, FileSpreadsheetIcon, FilterIcon, PrinterIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { SelectPegawai } from '@/features/umum/pegawai/components/common/field-pegawai';
import { SelectSkpd } from '@/features/umum/skpd/components/common/field-skpd';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { DateRangeSelect } from '@/shared/components/field/date-range';
import { SelectStatus } from '@/shared/components/field/status';
import { SelectTahun } from '@/shared/components/field/tahun';
import { Loading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useTahun } from '@/shared/hooks/use-tahun';
import { formatPlainDate } from '@/shared/utils/date';
import { PATHNAME, STATUS_PERJALANAN_DINAS } from '../../constants';
import { useGetPerjalananDinasRekap } from '../../hooks';
import type { GetPerjalananDinasRekapParams } from '../../types';
import { RekapPerjalananDinasTable } from '../common/rekap-table';

type AppliedRekapState = {
	params: GetPerjalananDinasRekapParams;
	namaSkpd?: string;
	namaPegawai?: string;
	statusLabel?: string;
};

export const RekapPerjalananDinasPage = () => {
	const router = useRouter();
	const { pegawai, isFetchingPegawai } = useSessionContext();
	const { tahun: defaultTahun } = useTahun();
	const { formatPangkat } = usePangkatGolongan();
	const { data: skpdDefault } = useGetSkpdDetail('default', {
		enabled: !pegawai?.skpdId && !isFetchingPegawai
	});

	const [selectedSkpdId, setSelectedSkpdId] = useState<string | null>(null);
	const [selectedSkpdNama, setSelectedSkpdNama] = useState<string | undefined>(undefined);
	const [selectedTahun, setSelectedTahun] = useState<number>(defaultTahun);
	const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(undefined);
	const [selectedPegawaiId, setSelectedPegawaiId] = useState<string | null>(null);
	const [selectedPegawaiNama, setSelectedPegawaiNama] = useState<string | undefined>(undefined);
	const [selectedStatus, setSelectedStatus] = useState<number | null>(null);
	const [isExporting, setIsExporting] = useState(false);

	const [appliedState, setAppliedState] = useState<AppliedRekapState | null>(null);

	useEffect(() => {
		if (pegawai?.skpdId) {
			setSelectedSkpdId(pegawai.skpdId);
		} else if (skpdDefault?.id) {
			setSelectedSkpdId(skpdDefault.id);
			setSelectedSkpdNama(skpdDefault.nama);
		}
	}, [pegawai?.skpdId, skpdDefault?.id, skpdDefault?.nama]);

	useEffect(() => {
		if (defaultTahun) {
			setSelectedTahun(defaultTahun);
		}
	}, [defaultTahun]);

	const { data: skpdSelectedDetail } = useGetSkpdDetail(selectedSkpdId || '', {
		enabled: Boolean(selectedSkpdId)
	});

	const resolvedNamaSkpd = selectedSkpdNama || skpdSelectedDetail?.nama;

	const queryParams: GetPerjalananDinasRekapParams = useMemo(
		() => appliedState?.params ?? { skpdId: '', tahun: defaultTahun },
		[appliedState?.params, defaultTahun]
	);

	const { data, isLoading, isFetching, refetch } = useGetPerjalananDinasRekap(queryParams, {
		enabled: Boolean(appliedState?.params.skpdId) && Boolean(appliedState?.params.tahun)
	});

	const items = data?.items || [];
	const _items_ = useMemo(
		() => data?.items?.map((d) => ({ ...d, pangkatGol: formatPangkat(d.pangkatGol) })) ?? [],
		[data, formatPangkat]
	);

	const handleTampilkan = () => {
		if (!selectedSkpdId) {
			toast.error('Silakan pilih SKPD terlebih dahulu');
			return;
		}
		if (!selectedTahun) {
			toast.error('Silakan pilih Tahun Anggaran terlebih dahulu');
			return;
		}

		const hasFrom = Boolean(selectedRange?.from);
		const hasTo = Boolean(selectedRange?.to);
		if (hasFrom !== hasTo) {
			toast.error('Tanggal mulai dan tanggal akhir harus diisi bersamaan');
			return;
		}

		const tanggalMulai = selectedRange?.from ? formatPlainDate(selectedRange.from) : undefined;
		const tanggalAkhir = selectedRange?.to ? formatPlainDate(selectedRange.to) : undefined;

		if (tanggalMulai && tanggalAkhir && tanggalMulai > tanggalAkhir) {
			toast.error('Tanggal mulai tidak boleh melebihi tanggal akhir');
			return;
		}

		const nextParams: GetPerjalananDinasRekapParams = {
			skpdId: selectedSkpdId,
			tahun: selectedTahun,
			...(tanggalMulai && tanggalAkhir ? { tanggalMulai, tanggalAkhir } : {}),
			...(selectedPegawaiId ? { pegawaiId: selectedPegawaiId } : {}),
			...(selectedStatus !== null && selectedStatus !== undefined ? { status: selectedStatus } : {})
		};

		const statusLabel =
			selectedStatus !== null && selectedStatus !== undefined
				? STATUS_LABEL[selectedStatus] || String(selectedStatus)
				: undefined;

		const isSameParams =
			appliedState && JSON.stringify(appliedState.params) === JSON.stringify(nextParams);

		setAppliedState({
			params: nextParams,
			namaSkpd: resolvedNamaSkpd,
			namaPegawai: selectedPegawaiId ? selectedPegawaiNama : undefined,
			statusLabel
		});

		if (isSameParams) {
			void refetch();
		}
	};

	const handleExportExcel = async () => {
		if (!appliedState || items.length === 0) {
			toast.error('Tidak ada data untuk diekspor');
			return;
		}
		setIsExporting(true);
		try {
			const { exportRekapPerjalananDinasToExcel } = await import('../../excel-service');
			await exportRekapPerjalananDinasToExcel({
				items,
				namaSkpd: appliedState.namaSkpd,
				tahun: appliedState.params.tahun,
				tanggalMulai: appliedState.params.tanggalMulai,
				tanggalAkhir: appliedState.params.tanggalAkhir,
				namaPegawai: appliedState.namaPegawai,
				statusLabel: appliedState.statusLabel
			});
		} catch (error) {
			toast.error(error instanceof Error ? error.message : 'Gagal mengekspor Excel');
		} finally {
			setIsExporting(false);
		}
	};

	return (
		<section>
			{(isLoading || isFetching) && <Loading className='absolute z-20' />}

			<div className='bg-card mb-2 rounded-lg border p-4 print:hidden'>
				<div className='grid grid-cols-1 items-end gap-4 md:grid-cols-2 lg:grid-cols-12'>
					<div className='flex min-w-0 flex-col gap-1.5 lg:col-span-3'>
						<label className='text-muted-foreground text-sm font-medium' htmlFor='rekap-skpd'>
							SKPD
						</label>
						<SelectSkpd
							className='w-full'
							id='rekap-skpd'
							label='SKPD'
							multiple={false}
							onChange={(val) => {
								setSelectedSkpdId(val);
								setSelectedPegawaiId(null);
								setSelectedPegawaiNama(undefined);
							}}
							onValueChange={(skpd) => setSelectedSkpdNama(skpd?.nama)}
							params={{ usedBy: 'perjalanan-dinas' }}
							value={selectedSkpdId}
						/>
					</div>
					<div className='flex min-w-0 flex-col gap-1.5 lg:col-span-2'>
						<label className='text-muted-foreground text-sm font-medium' htmlFor='rekap-tahun'>
							Tahun
						</label>
						<SelectTahun
							className='w-full'
							id='rekap-tahun'
							label='Tahun'
							onChange={(val) => {
								if (typeof val === 'number') setSelectedTahun(val);
							}}
							value={selectedTahun}
						/>
					</div>
					<div className='flex min-w-0 flex-col gap-1.5 lg:col-span-3'>
						<label className='text-muted-foreground text-sm font-medium' htmlFor='rekap-tanggal'>
							Rentang Tanggal (Opsional)
						</label>
						<DateRangeSelect
							className='w-full'
							id='rekap-tanggal'
							onSelect={(range) => setSelectedRange(range)}
							placeholder='Semua tanggal'
							selected={selectedRange}
						/>
					</div>
					<div className='flex min-w-0 flex-col gap-1.5 lg:col-span-2'>
						<label className='text-muted-foreground text-sm font-medium' htmlFor='rekap-pegawai'>
							Pegawai (Opsional)
						</label>
						<SelectPegawai
							className='w-full'
							id='rekap-pegawai'
							label='Pegawai (Opsional)'
							onChange={(val) => setSelectedPegawaiId(val)}
							onValueChange={(peg) => setSelectedPegawaiNama(peg?.nama)}
							params={selectedSkpdId ? { skpdId: selectedSkpdId, limit: 100 } : undefined}
							showClear
							value={selectedPegawaiId}
						/>
					</div>
					<div className='flex min-w-0 flex-col gap-1.5 lg:col-span-2'>
						<label className='text-muted-foreground text-sm font-medium' htmlFor='rekap-status'>
							Status (Opsional)
						</label>
						<SelectStatus
							className='w-full'
							id='rekap-status'
							items={STATUS_PERJALANAN_DINAS}
							label='Status (Opsional)'
							onValueChange={(val) => {
								setSelectedStatus(val);
							}}
							placeholder='Semua status'
							showClear
							value={selectedStatus}
						/>
					</div>
				</div>

				<div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
					<Button onClick={() => router.push(PATHNAME)} type='button' variant='destructive'>
						<ArrowLeftIcon />
						Kembali
					</Button>
					<div className='flex flex-wrap items-center gap-2'>
						<Button
							disabled={!appliedState || items.length === 0 || isFetching || isExporting}
							onClick={handleExportExcel}
							type='button'
							variant='outline'
						>
							<FileSpreadsheetIcon />
							{isExporting ? 'Mengunduh...' : 'Unduh Excel'}
						</Button>
						<Button
							disabled={!appliedState || items.length === 0 || isFetching}
							onClick={() => window.print()}
							type='button'
							variant='outline'
						>
							<PrinterIcon />
							Cetak
						</Button>
						<Button disabled={isFetching} onClick={handleTampilkan} type='button'>
							<FilterIcon />
							Tampilkan
						</Button>
					</div>
				</div>
			</div>

			{appliedState ? (
				<div className='bg-card overflow-x-auto rounded-lg border p-4 print:overflow-visible print:border-0 print:p-0'>
					<RekapPerjalananDinasTable
						items={items}
						namaPegawai={appliedState.namaPegawai}
						namaSkpd={appliedState.namaSkpd}
						statusLabel={appliedState.statusLabel}
						tahun={appliedState.params.tahun}
						tanggalAkhir={appliedState.params.tanggalAkhir}
						tanggalMulai={appliedState.params.tanggalMulai}
					/>
				</div>
			) : (
				<div className='bg-card text-muted-foreground rounded-lg border p-8 text-center text-sm print:hidden'>
					Pilih SKPD dan Tahun Anggaran, lalu klik <strong>Tampilkan</strong> untuk melihat rekapitulasi
					perjalanan dinas.
				</div>
			)}
		</section>
	);
};
