'use client';

import { FileSpreadsheetIcon, PrinterIcon, RefreshCcw, SlidersHorizontalIcon } from 'lucide-react';
import { notFound, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { ITEMS_JENIS_PEGAWAI } from '@/features/umum/pegawai/constants';
import type { JenisPegawai } from '@/features/umum/pegawai/types';
import { useReportSettingsContext } from '@/features/umum/presensi/providers/report-settings-provider';
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger
} from '@/shared/components/ui/shadcn/select';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/shadcn/tabs';
import { useGetPresensiReportBulanan } from '../../hooks';
import { ReportBulananTable } from '../common/report-bulanan/report-bulanan-table';

const BULAN_LABELS = [
	'Januari',
	'Februari',
	'Maret',
	'April',
	'Mei',
	'Juni',
	'Juli',
	'Agustus',
	'September',
	'Oktober',
	'November',
	'Desember'
];

export const PresensiReportBulananPage = () => {
	const { pegawai, isPending, isAdmin } = useSessionContext();
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();

	const { settings, setOpenSetting } = useReportSettingsContext();
	const [activeTab, setActiveTab] = useState<JenisPegawai>('PNS');
	const [isExporting, setIsExporting] = useState(false);

	const skpdId = searchParams.get('skpdId') || pegawai?.skpdId || undefined;
	const { data: kopSurat } = useGetKopSuratDetail({ id: 'default', skpdId });

	const handleExportExcel = async () => {
		if (!data) return;
		setIsExporting(true);
		try {
			const { exportPresensiBulananToExcel } = await import('../../excel-service');
			await exportPresensiBulananToExcel({
				data,
				periode,
				jenisPegawaiLabel: ITEMS_JENIS_PEGAWAI.find((j) => j.value === activeTab)?.label || 'NON ASN',
				kopSurat: kopSurat ?? null,
				activeTabValue: activeTab,
				settings
			});
		} catch (error) {
			console.error('Export failed:', error);
		} finally {
			setIsExporting(false);
		}
	};
	const handlePrint = () => {
		window.print();
	};

	const now = new Date();
	const curMonth = now.getMonth() + 1;
	const curYear = now.getFullYear();

	const paramBulan = searchParams.get('bulan') ? Number(searchParams.get('bulan')) : curMonth;
	const paramTahun = searchParams.get('tahun') ? Number(searchParams.get('tahun')) : curYear;

	const { data, isFetching, error, refetch } = useGetPresensiReportBulanan(
		{ skpdId, bulan: paramBulan, tahun: paramTahun },
		{ enabled: !!skpdId }
	);

	const handleFilterChange = (key: string, val: string | null) => {
		const newParams = new URLSearchParams(searchParams);
		if (val) {
			newParams.set(key, val);
		} else {
			newParams.delete(key);
		}
		router.replace(`${pathname}?${newParams.toString()}`);
	};

	const yearsList = useMemo(() => {
		const list = [];
		for (let y = 2026; y <= curYear; y++) {
			list.push({ value: String(y), label: String(y) });
		}
		return list;
	}, [curYear]);

	if (isPending) return <PageLoading />;
	if (!isAdmin && !pegawai?.skpdId) return notFound();
	const periode = `Bulan ${BULAN_LABELS[(data?.bulan ?? paramBulan) - 1]} Tahun ${data?.tahun ?? paramTahun}`;
	return (
		<>
			{isFetching && <Loading className='absolute z-20' />}

			<section className='sticky top-13 left-0 z-10 backdrop-blur-sm print:hidden'>
				<div className='grid items-center p-2 lg:grid-cols-3'>
					<h3 className='text-muted-foreground px-3 font-bold tracking-wide uppercase'>
						Rekapitulasi Presensi SKPD
					</h3>
					<div className='col-span-2 flex flex-wrap items-center justify-end gap-2'>
						{isAdmin && (
							<SkpdSearchParam clearParams={['page']} name='skpdId' params={{ usedBy: 'presensi' }} />
						)}

						<Select
							items={BULAN_LABELS.map((b, i) => ({ value: String(i + 1), label: b }))}
							onValueChange={(val) => handleFilterChange('bulan', val)}
							value={String(paramBulan)}
						>
							<SelectTrigger>{BULAN_LABELS[paramBulan - 1]}</SelectTrigger>
							<SelectContent>
								{BULAN_LABELS.map((b, i) => (
									<SelectItem className='text-xs' key={i} value={String(i + 1)}>
										{b}
									</SelectItem>
								))}
							</SelectContent>
						</Select>

						<Select
							items={yearsList}
							onValueChange={(val) => handleFilterChange('tahun', val)}
							value={String(paramTahun)}
						>
							<SelectTrigger>{paramTahun}</SelectTrigger>
							<SelectContent>
								{yearsList.map((y) => (
									<SelectItem className='text-xs' key={y.value} value={y.value}>
										{y.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>

						<Button disabled={isFetching} onClick={() => refetch()} size='icon' variant='outline'>
							<RefreshCcw className='size-3.5' />
						</Button>
						<Button disabled={!data} onClick={() => setOpenSetting(true)} variant='outline'>
							<SlidersHorizontalIcon className='size-3.5' />
							<span>Pengaturan</span>
						</Button>
						<Button disabled={!data || isExporting} onClick={handleExportExcel} variant='outline'>
							<FileSpreadsheetIcon className='size-3.5' />
							<span>{isExporting ? 'Mengekspor...' : 'Ekspor Excel'}</span>
						</Button>
						<Button disabled={!data} onClick={() => handlePrint()}>
							<PrinterIcon className='size-3.5' />

							<span>Cetak </span>
						</Button>
					</div>
				</div>
			</section>
			<Tabs
				className='sticky left-0 z-0 w-full print:hidden'
				onValueChange={(val) => setActiveTab(val)}
				render={<section />}
				value={activeTab}
			>
				<TabsList className='mx-auto w-full'>
					{ITEMS_JENIS_PEGAWAI.map((jenis) => (
						<TabsTrigger key={jenis.value} value={jenis.value}>
							{jenis.label}
						</TabsTrigger>
					))}
				</TabsList>
			</Tabs>

			<section>
				{data && (
					<ReportBulananTable activeTab={activeTab} data={data} kopSurat={kopSurat} periode={periode} />
				)}
				{error && (
					<div className='border-destructive rounded-xl border p-4'>
						<p className='text-center font-semibold'>
							{error?.userMessage ? error.userMessage : 'Belum ada data'} untuk periode {periode}
						</p>
					</div>
				)}
			</section>
		</>
	);
};

export default PresensiReportBulananPage;
