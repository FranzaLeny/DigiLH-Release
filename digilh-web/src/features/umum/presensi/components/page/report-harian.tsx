'use client';

import { FileSpreadsheetIcon, PrinterIcon, SlidersHorizontalIcon } from 'lucide-react';
import { notFound, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { ITEMS_JENIS_PEGAWAI } from '@/features/umum/pegawai/constants';
import type { JenisPegawai } from '@/features/umum/pegawai/types';
import { useReportSettingsContext } from '@/features/umum/presensi/providers/report-settings-provider';
import { SkpdSearchParam } from '@/features/umum/skpd/components/common/field-skpd';
import { DateButtonSelect } from '@/shared/components/field/date';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/shadcn/tabs';
import { useGetPresensiReportHarian } from '../../hooks';
import { ReportHarianTable } from '../common/report-harian/report-harian-table';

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

export const PresensiReportHarianPage = () => {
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
			const { exportPresensiHarianToExcel } = await import('../../excel-service');
			await exportPresensiHarianToExcel({
				data,
				tanggalStr: tanggalStrIndo,
				jenisPegawaiLabel: ITEMS_JENIS_PEGAWAI.find((j) => j.value === activeTab)?.label || 'NON ASN',
				kopSurat,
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

	const todayStr = new Date().toLocaleDateString('sv-SE');
	const tanggal = searchParams.get('tanggal') || todayStr;
	const dateValue = new Date(tanggal);

	const handleDateChange = (date?: Date) => {
		const newParams = new URLSearchParams(searchParams);
		if (date) {
			newParams.set('tanggal', date.toLocaleDateString('sv-SE'));
		} else {
			newParams.delete('tanggal');
		}
		router.replace(`${pathname}?${newParams.toString()}`);
	};

	const { data, isFetching, error } = useGetPresensiReportHarian(
		{ skpdId, tanggal },
		{ enabled: !!skpdId }
	);

	const formatTanggalIndo = (dateStr: string) => {
		if (!dateStr) return '';
		const parts = dateStr.split('-');
		if (parts.length !== 3) return dateStr;
		const year = parts[0];
		const monthIdx = Number.parseInt(parts[1], 10) - 1;
		const day = Number.parseInt(parts[2], 10);
		return `${day} ${BULAN_LABELS[monthIdx]} ${year}`;
	};

	if (isPending) return <PageLoading />;
	if (!isAdmin && !pegawai?.skpdId) return notFound();

	const tanggalStrIndo = formatTanggalIndo(data?.tanggal || tanggal);

	return (
		<>
			{isFetching && <Loading className='absolute z-20' />}

			<section className='sticky top-13 left-0 -mt-1 backdrop-blur-sm print:hidden'>
				<div className='grid items-center py-2 lg:grid-cols-3'>
					<h3 className='text-muted-foreground font-bold tracking-wide uppercase'>Daftar Hadir SKPD</h3>
					<div className='col-span-2 flex flex-wrap items-center justify-end gap-4'>
						{isAdmin && (
							<SkpdSearchParam clearParams={['page']} name='skpdId' params={{ usedBy: 'presensi' }} />
						)}
						<DateButtonSelect
							calendarProps={{ fixedWeeks: false }}
							className='max-w-48'
							label='Tanggal'
							onSelect={handleDateChange}
							value={dateValue}
							variant='outline'
						/>

						<Button disabled={!data} onClick={() => setOpenSetting(true)} variant='outline'>
							<SlidersHorizontalIcon className='size-3.5' />
							<span>Pengaturan </span>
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
				className='mx-auto w-full print:hidden'
				onValueChange={(val) => setActiveTab(val)}
				render={<section />}
				value={activeTab}
			>
				<TabsList className='sticky left-4 mx-auto w-fit flex-wrap lg:w-full lg:max-w-[21cm] print:hidden'>
					{ITEMS_JENIS_PEGAWAI.map((jenis) => (
						<TabsTrigger key={jenis.value} value={jenis.value}>
							{jenis.label}
						</TabsTrigger>
					))}
				</TabsList>
			</Tabs>

			<section>
				{data && (
					<ReportHarianTable
						activeTab={activeTab}
						data={data}
						kopSurat={kopSurat}
						tanggalStr={tanggalStrIndo}
					/>
				)}
				{error && (
					<div className='border-destructive rounded-xl border p-4'>
						<p className='text-center font-semibold'>
							{error?.userMessage ? error.userMessage : 'Belum ada data'} untuk tanggal {tanggalStrIndo}
						</p>
					</div>
				)}
			</section>
		</>
	);
};

export default PresensiReportHarianPage;
