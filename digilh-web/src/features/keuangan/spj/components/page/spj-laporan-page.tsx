'use client';

import { DownloadIcon, PrinterIcon, SettingsIcon } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { SelectSkpd } from '@/features/umum/skpd/components/common/field-skpd';
import { TahunSearchParam } from '@/shared/components/field/tahun';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/shared/components/ui/shadcn/select';
import { useIsMobile } from '@/shared/hooks/use-mobile';
import { formatLongDate, formatPlainDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { formatCSSPage, formatCSSVariable } from '@/shared/utils/print-css';
import { DEFAULT_SPJ_SETTINGS } from '../../constants';
import { useLaporanSpj } from '../../hooks';
import type { SpjExcelSettings } from '../../types/excel';
import { SpjLaporanTable } from '../common/spj-laporan-table';
import { SpjSettingsSheet } from '../common/spj-settings-sheet';

const BULAN_OPTIONS = [
	{ value: '1', label: 'Januari' },
	{ value: '2', label: 'Februari' },
	{ value: '3', label: 'Maret' },
	{ value: '4', label: 'April' },
	{ value: '5', label: 'Mei' },
	{ value: '6', label: 'Juni' },
	{ value: '7', label: 'Juli' },
	{ value: '8', label: 'Agustus' },
	{ value: '9', label: 'September' },
	{ value: '10', label: 'Oktober' },
	{ value: '11', label: 'November' },
	{ value: '12', label: 'Desember' }
];

export const SpjLaporanPage = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const pathName = usePathname();
	const isMobile = useIsMobile();

	const tahunString = searchParams?.get('tahun');
	const skpdId = searchParams?.get('skpdId') ?? undefined;
	const bulanString = searchParams?.get('bulan');

	const [tahun, setTahun] = useState(new Date().getFullYear());
	const [bulan, setBulan] = useState<number | undefined>(
		bulanString ? Number(bulanString) : undefined
	);

	const [openSettings, setOpenSettings] = useState(false);
	const [settings, setSettings] = useState<SpjExcelSettings>(() => ({
		tanggalTtd: formatPlainDate(new Date()),
		...DEFAULT_SPJ_SETTINGS
	}));

	useEffect(() => {
		try {
			const stored = localStorage.getItem('spj_report_settings');
			if (stored) {
				const parsed = JSON.parse(stored);
				setSettings((prev) => ({ ...prev, ...parsed }));
			}
		} catch (err) {
			console.error('Failed to parse SPJ settings from localStorage:', err);
		}
	}, []);

	useEffect(() => {
		if (tahunString && !Number.isNaN(Number(tahunString))) {
			setTahun(Number(tahunString));
		}
	}, [tahunString]);

	useEffect(() => {
		if (bulanString && !Number.isNaN(Number(bulanString))) {
			setBulan(Number(bulanString));
		}
	}, [bulanString]);

	const { data, isLoading: isPending } = useLaporanSpj(
		{ tahun, skpdId },
		{ enabled: !!bulan && !!skpdId }
	);

	useEffect(() => {
		if (data?.items) {
			setSettings((prev) => ({
				...prev,
				jabatanKepalaSkpd: prev.jabatanKepalaSkpd || data.items.jabatanKepalaSkpd || '',
				nipKepalaSkpd: prev.nipKepalaSkpd || data.items.nipKepalaSkpd || '',
				pangkatKepalaSkpd: prev.pangkatKepalaSkpd || data.items.pangkatKepalaSkpd || ''
			}));
		}
	}, [data?.items]);

	const handleApplySettings = (newSettings: SpjExcelSettings) => {
		setSettings(newSettings);
		if (typeof window !== 'undefined') {
			try {
				localStorage.setItem('spj_report_settings', JSON.stringify(newSettings));
			} catch (err) {
				console.error('Failed to save SPJ settings to localStorage:', err);
			}
		}
	};

	const handleSkpdChange = (val: string | null) => {
		const params = new URLSearchParams(searchParams ?? '');
		if (val) {
			params.set('skpdId', val);
		} else {
			params.delete('skpdId');
		}
		router.replace(`${pathName}?${params.toString()}`);
	};

	const handleBulanChange = (val: string | null) => {
		if (!val) return;
		const params = new URLSearchParams(searchParams ?? '');
		params.set('bulan', val);
		router.replace(`${pathName}?${params.toString()}`);
	};

	const exportExcel = async () => {
		if (!bulan || !data?.items) return;

		const { initWorkbook, saveWorkbook } = await import('@/shared/utils/excel');
		const { generateSheetSettingsSpj, generateSheetSpjFungsional } = await import(
			'../../services/excel'
		);

		const wb = initWorkbook({
			title: 'Laporan SPJ Fungsional',
			category: 'SPJ',
			keywords: 'SPJ, Fungsional'
		});

		generateSheetSettingsSpj(wb, settings, tahun);

		await generateSheetSpjFungsional(wb, data.items, tahun, settings);

		const namaSkpd = data.items.namaSkpd?.replace(/[^a-zA-Z0-9]/g, '_') || 'SKPD';
		const fileName = `SPJ_Fungsional_${tahun}_${namaSkpd}.xlsx`;

		await saveWorkbook(wb, fileName);
	};

	return (
		<>
			<SpjSettingsSheet
				onApply={handleApplySettings}
				onOpenChange={setOpenSettings}
				open={openSettings}
				settings={settings}
			/>

			<section className='sticky left-0 mb-2 print:hidden'>
				<div className='card flex flex-wrap items-center gap-4 rounded p-4'>
					<TahunSearchParam defaultValue={tahun} showValue />
					<div className='w-50'>
						<Select
							items={BULAN_OPTIONS}
							onValueChange={handleBulanChange}
							value={bulan?.toString() ?? ''}
						>
							<SelectTrigger>
								<SelectValue placeholder='Pilih Bulan' />
							</SelectTrigger>
							<SelectContent>
								{BULAN_OPTIONS.map((opt) => (
									<SelectItem key={opt.value} value={opt.value}>
										{opt.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<SelectSkpd
						className='min-w-2xs flex-1'
						multiple={false}
						onChange={handleSkpdChange}
						params={{ isSkpd: 1, usedBy: 'spj' }}
						value={skpdId ?? null}
					/>
					<div className='ml-auto flex items-center gap-2'>
						<Button
							onClick={() => setOpenSettings(true)}
							size={isMobile ? 'icon' : 'default'}
							variant='outline'
						>
							<SettingsIcon className='size-4' />
							<span className='not-md:hidden'>Pengaturan</span>
						</Button>
						<Button
							disabled={!data || isPending || !bulan}
							onClick={() => window.print()}
							size={isMobile ? 'icon' : 'default'}
							variant='outline'
						>
							<PrinterIcon className='size-4' />
							<span className='not-md:hidden'>Cetak</span>
						</Button>
						<Button
							disabled={!data || isPending || !bulan}
							onClick={exportExcel}
							size={isMobile ? 'icon' : 'default'}
							variant='outline'
						>
							<DownloadIcon className='size-4' />
							<span className='not-md:hidden'>Excel</span>
						</Button>
					</div>
				</div>
			</section>

			<section>
				{!bulan ? (
					<div className='p-8 text-center text-gray-500 print:hidden'>
						Silakan pilih bulan terlebih dahulu
					</div>
				) : isPending ? (
					<div className='p-8 text-center text-gray-500 print:hidden'>Memuat data...</div>
				) : (
					<div className='print-container' style={formatCSSVariable(settings)}>
						<style>{formatCSSPage(settings, true)}</style>

						<div className='mb-2 w-full'>
							<div className='flex h-fit max-h-20 items-center gap-4'>
								<img alt='Logo' className='h-[2cm] w-16 object-contain' src='/images/logo/app-logo.webp' />
								<div className='flex flex-1 flex-col justify-around font-bold'>
									<div className='uppercase'>
										PEMERINTAH {settings.namaDaerah?.toUpperCase() || 'KABUPATEN LEMBATA'}
									</div>
									<div className='uppercase'>SKPD : {data?.items?.namaSkpd}</div>
									<div>Tahun Anggaran : {tahun}</div>
								</div>
							</div>
							<div className='mb-4 text-center font-bold'>
								<div>LAPORAN PERTANGGUNGJAWABAN SKPD</div>
								<div>(SPJ ADMINISTRATIF)</div>
								<div className='mt-1 font-normal'>
									Bulan : {BULAN_OPTIONS.find((o) => o.value === bulan?.toString())?.label}
								</div>
							</div>
						</div>

						<SpjLaporanTable bulan={bulan} spj={data?.items?.spj} />

						<div className='mt-4 flex w-full break-inside-avoid justify-between'>
							<div className='w-1/2 text-center'>
								<div className='mb-24'>Menyetujui,</div>
								<div className='font-bold underline'>-</div>
								<div>NIP: -</div>
							</div>
							<div className='mx-auto w-1/2 text-center'>
								<div>
									{settings.lokasiTtd || 'Lewoleba'},{' '}
									{formatLongDate(settings.tanggalTtd) || formatLongDate(new Date())}
								</div>
								<div>Disiapkan oleh,</div>
								<div className='mb-24 font-bold uppercase'>
									{settings.jabatanKepalaSkpd || data?.items?.jabatanKepalaSkpd || 'PENGGUNA ANGGARAN'}
								</div>
								<div className='font-bold underline'>{settings.namaKepalaSkpd || '-'}</div>
								<div>{formatNip(settings.nipKepalaSkpd || data?.items?.nipKepalaSkpd, 'NIP') || '-'}</div>
							</div>
						</div>
					</div>
				)}
			</section>
		</>
	);
};
