'use client';

import { mergeProps, useRender } from '@base-ui/react';
import { DownloadIcon, PrinterIcon, SettingsIcon } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useEffect, useState } from 'react';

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
import { cn } from '@/shared/utils/css';
import { formatLongDate, formatPlainDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { formatCSSPage, formatCSSVariable } from '@/shared/utils/print-css';
import { DEFAULT_SPJ_SETTINGS } from '../../constants';
import { useLaporanSpj } from '../../hooks';
import type { LaporanSpjItem } from '../../types';
import type { SpjExcelSettings } from '../../types/excel';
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
const formatRp = (val: number | undefined | null) => {
	if (!val) return 'Rp0,00';
	if (val < 0) {
		return `(Rp${(val * -1).toLocaleString('id-ID', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		})})`;
	}
	return `Rp${val.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const Th = ({ className, render, ...props }: useRender.ComponentProps<'td'>) => {
	return useRender({
		defaultTagName: 'th',
		props: mergeProps<'td'>({ className: cn('text-center', className) }, props),
		render,
		state: { slot: 'column' }
	});
};
const Td = ({ className, render, ...props }: useRender.ComponentProps<'td'>) => {
	return useRender({
		defaultTagName: 'td',
		props: mergeProps<'td'>({ className: cn('text-right', className) }, props),
		render,
		state: { slot: 'column' }
	});
};

const RowBkulaporan = ({
	bkuItems,
	bulan,
	hideKodeLevel,
	showJumlah
}: {
	bkuItems: LaporanSpjItem[];
	bulan: number;
	hideKodeLevel?: number;
	showJumlah?: boolean;
}) => {
	const idx = (bulan ?? 1) - 1;
	const summaryItems = bkuItems?.filter((item) => item.level === 1) ?? [];
	const summary = [...summaryItems].reduce((acc, item) => {
		acc.sisa = item?.sisa?.map((val, i) => (val ?? 0) + (acc.sisa?.[i] ?? 0)) || acc.sisa;
		acc.realisasi =
			item?.realisasi?.map((val, i) => (val ?? 0) + (acc.realisasi?.[i] ?? 0)) || acc.realisasi;
		acc.lsGaji = item?.lsGaji?.map((val, i) => (val ?? 0) + (acc.lsGaji?.[i] ?? 0)) || acc.lsGaji;
		acc.lsLain = item?.lsLain?.map((val, i) => (val ?? 0) + (acc.lsLain?.[i] ?? 0)) || acc.lsLain;
		acc.upGuTu = item?.upGuTu?.map((val, i) => (val ?? 0) + (acc.upGuTu?.[i] ?? 0)) || acc.upGuTu;
		acc.realisasiTotal =
			item?.realisasiTotal?.map((val, i) => (val ?? 0) + (acc.realisasiTotal?.[i] ?? 0)) ||
			acc.realisasiTotal;
		acc.lsGajiTotal =
			item?.lsGajiTotal?.map((val, i) => (val ?? 0) + (acc.lsGajiTotal?.[i] ?? 0)) || acc.lsGajiTotal;
		acc.lsLainTotal =
			item?.lsLainTotal?.map((val, i) => (val ?? 0) + (acc.lsLainTotal?.[i] ?? 0)) || acc.lsLainTotal;
		acc.upGuTuTotal =
			item?.upGuTuTotal?.map((val, i) => (val ?? 0) + (acc.upGuTuTotal?.[i] ?? 0)) || acc.upGuTuTotal;
		acc.pagu = (item?.pagu ?? 0) + (acc.pagu ?? 0);
		return acc;
	}, {} as LaporanSpjItem);
	return (
		<>
			{bkuItems.map((item) => {
				const hideKode = item.level === hideKodeLevel;
				return (
					<Fragment key={item.kodeUrut}>
						<tr>
							{!hideKode && <Td className='text-left'>{item.kode}</Td>}
							<Td className='text-left' colSpan={hideKode ? 2 : 1}>
								{item.uraian}
							</Td>
							<Td>{formatRp(item.pagu)}</Td>
							<Td>{formatRp(idx > 0 ? (item.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
							<Td>{formatRp(item.lsGaji?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.lsGajiTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(idx > 0 ? (item.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
							<Td>{formatRp(item.lsLain?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.lsLainTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(idx > 0 ? (item.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
							<Td>{formatRp(item.upGuTu?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.upGuTuTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.realisasiTotal?.[idx] ?? 0)}</Td>
							<Td>{formatRp(item.sisa?.[idx] ?? 0)}</Td>
						</tr>
					</Fragment>
				);
			})}
			{showJumlah && (
				<tr className='border-t-2 font-bold'>
					<Td className='py-6 text-left' colSpan={2}>
						Jumlah
					</Td>
					<Td>{formatRp(summary?.pagu ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (summary?.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(summary?.lsGaji?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.lsGajiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (summary?.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(summary?.lsLain?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.lsLainTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (summary?.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(summary?.upGuTu?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.upGuTuTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.realisasiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(summary?.sisa?.[idx] ?? 0)}</Td>
				</tr>
			)}
		</>
	);
};

const RowTitle = ({ title }: { title: string }) => {
	return (
		<tr className='bg-red-500/10 font-bold'>
			<Td className='text-left' colSpan={14}>
				{title}
			</Td>
		</tr>
	);
};

const RowJumlah = ({
	bkuItems,
	bulan,
	title
}: {
	bkuItems: LaporanSpjItem[];
	bulan: number;
	title: string;
}) => {
	const idx = (bulan ?? 1) - 1;
	const summary = bkuItems?.reduce((acc, item) => {
		acc.sisa = item?.sisa?.map((val, i) => (val ?? 0) + (acc.sisa?.[i] ?? 0)) || acc.sisa;
		acc.realisasi =
			item?.realisasi?.map((val, i) => (val ?? 0) + (acc.realisasi?.[i] ?? 0)) || acc.realisasi;
		acc.lsGaji = item?.lsGaji?.map((val, i) => (val ?? 0) + (acc.lsGaji?.[i] ?? 0)) || acc.lsGaji;
		acc.lsLain = item?.lsLain?.map((val, i) => (val ?? 0) + (acc.lsLain?.[i] ?? 0)) || acc.lsLain;
		acc.upGuTu = item?.upGuTu?.map((val, i) => (val ?? 0) + (acc.upGuTu?.[i] ?? 0)) || acc.upGuTu;
		acc.realisasiTotal =
			item?.realisasiTotal?.map((val, i) => (val ?? 0) + (acc.realisasiTotal?.[i] ?? 0)) ||
			acc.realisasiTotal;
		acc.lsGajiTotal =
			item?.lsGajiTotal?.map((val, i) => (val ?? 0) + (acc.lsGajiTotal?.[i] ?? 0)) || acc.lsGajiTotal;
		acc.lsLainTotal =
			item?.lsLainTotal?.map((val, i) => (val ?? 0) + (acc.lsLainTotal?.[i] ?? 0)) || acc.lsLainTotal;
		acc.upGuTuTotal =
			item?.upGuTuTotal?.map((val, i) => (val ?? 0) + (acc.upGuTuTotal?.[i] ?? 0)) || acc.upGuTuTotal;
		acc.pagu = (item?.pagu ?? 0) + (acc.pagu ?? 0);
		return acc;
	}, {} as LaporanSpjItem);
	return (
		<tr className='bg-blue-500/20 font-bold'>
			<Td className='text-left' colSpan={3}>
				{title}
			</Td>
			<Td>{formatRp(idx > 0 ? (summary?.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
			<Td>{formatRp(summary?.lsGaji?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.lsGajiTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(idx > 0 ? (summary?.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
			<Td>{formatRp(summary?.lsLain?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.lsLainTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(idx > 0 ? (summary?.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
			<Td>{formatRp(summary?.upGuTu?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.upGuTuTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.realisasiTotal?.[idx] ?? 0)}</Td>
			<Td>{formatRp(summary?.sisa?.[idx] ?? 0)}</Td>
		</tr>
	);
};

const RowBku = ({
	bkuItems,
	bulan,
	showNumber,
	...props
}: { bkuItems: LaporanSpjItem[]; bulan: number; showNumber?: boolean } & Omit<
	React.ComponentProps<'tr'>,
	'children'
>) => {
	const idx = (bulan ?? 1) - 1;
	return bkuItems?.map((item, index) => {
		return (
			<Fragment key={item.kodeUrut}>
				<tr {...props} className={cn(props.className)}>
					<Td className='text-left whitespace-nowrap' colSpan={3}>
						{showNumber ? `${index + 1}. ` : ''}
						{item.uraian}
					</Td>

					<Td>{formatRp(idx > 0 ? (item.lsGajiTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(item.lsGaji?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.lsGajiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (item.lsLainTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(item.lsLain?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.lsLainTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(idx > 0 ? (item.upGuTuTotal?.[idx - 1] ?? 0) : 0)}</Td>
					<Td>{formatRp(item.upGuTu?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.upGuTuTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.realisasiTotal?.[idx] ?? 0)}</Td>
					<Td>{formatRp(item.sisa?.[idx] ?? 0)}</Td>
				</tr>
			</Fragment>
		);
	});
};

const RowBkuPegeluaran = ({
	bku6 = [],
	bku7 = [],
	bku8 = [],
	bulan,
	bku9 = [],
	bku10 = [],
	bku11 = []
}: {
	bku6: LaporanSpjItem[];
	bku7: LaporanSpjItem[];
	bku8: LaporanSpjItem[];
	bku9: LaporanSpjItem[];
	bku10: LaporanSpjItem[];
	bku11: LaporanSpjItem[];
	bulan: number;
}) => {
	return (
		<>
			<RowTitle title='Pengeluaran :' />
			<RowTitle title='- SPJ :' />
			<RowBku bkuItems={bku6} bulan={bulan} />
			<RowTitle title='- Potongan :' />
			<RowBku bkuItems={bku7} bulan={bulan} showNumber />
			<RowJumlah bkuItems={bku7} bulan={bulan} title='Total Potongan' />
			<RowTitle title='- Pajak :' />
			<RowBku bkuItems={bku8} bulan={bulan} showNumber />
			<RowJumlah bkuItems={bku8} bulan={bulan} title='Total Pajak' />
			<RowTitle title='- SPJ (Neto) :' />
			<RowBku bkuItems={bku9} bulan={bulan} />
			<RowBku bkuItems={bku10} bulan={bulan} />
			<RowJumlah
				bkuItems={[...bku7, ...bku8, ...bku9, ...bku10]}
				bulan={bulan}
				title='Total Pengeluaran'
			/>
			<RowBku bkuItems={bku11} bulan={bulan} className='font-bold' />
		</>
	);
};

const RowBkuPenerimaan = ({ sp2d, bulan }: { sp2d: LaporanSpjItem[]; bulan: number }) => {
	return (
		<>
			<RowTitle title='Penerimaan :' />
			<RowTitle title='- SP2D:' />
			<RowBku bkuItems={sp2d} bulan={bulan} />
			<RowJumlah bkuItems={sp2d} bulan={bulan} title='JUMLAH PENERIMAAN SP2D BRUTO' />
		</>
	);
};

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
				<div className='card flex flex-wrap items-center gap-4 rounded p-4 shadow-sm'>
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
							className='cursor-pointer'
							onClick={() => setOpenSettings(true)}
							size={isMobile ? 'icon' : 'default'}
							variant='outline'
						>
							<SettingsIcon className='size-4' />
							<span className='not-md:hidden'>Pengaturan</span>
						</Button>
						<Button
							className='cursor-pointer'
							disabled={!data || isPending || !bulan}
							onClick={() => window.print()}
							size={isMobile ? 'icon' : 'default'}
							variant='outline'
						>
							<PrinterIcon className='size-4' />
							<span className='not-md:hidden'>Cetak</span>
						</Button>
						<Button
							className='cursor-pointer'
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

						<table className='table-print'>
							<thead className='bg-background sticky top-13 z-10 print:bg-transparent'>
								<tr>
									<Th rowSpan={2}>Kode Rekening</Th>
									<Th rowSpan={2}>Uraian</Th>
									<Th rowSpan={2}>Jumlah Anggaran</Th>
									<Td colSpan={3} render={<th />}>
										SPJ - LS Gaji
									</Td>
									<Td className='text-center' colSpan={3} render={<th />}>
										SPJ - LS Barang & Jasa
									</Td>
									<Td className='text-center' colSpan={3} render={<th />}>
										SPJ - UP/GU/TU
									</Td>
									<Th rowSpan={2}>
										Jumlah SPJ (LS +<br />
										UP/GU/TU) s.d
										<br />
										Bulan ini
									</Th>
									<Th rowSpan={2}>
										Sisa Pagu
										<br />
										Anggaran
									</Th>
								</tr>
								<tr>
									<Th>s.d. Bulan Lalu</Th>
									<Th>Bulan Ini</Th>
									<Th>s.d. Bulan Ini</Th>
									<Th>s.d. Bulan Lalu</Th>
									<Th>Bulan Ini</Th>
									<Th>s.d. Bulan Ini</Th>
									<Th>s.d. Bulan Lalu</Th>
									<Th>Bulan Ini</Th>
									<Th>s.d. Bulan Ini</Th>
								</tr>
								<tr className='text-center'>
									<Th>1</Th>
									<Th>2</Th>
									<Th>3</Th>
									<Th>4</Th>
									<Th>5</Th>
									<Th>6 = (4+5)</Th>
									<Th>7</Th>
									<Th>8</Th>
									<Th>9 = (7+8)</Th>
									<Th>10</Th>
									<Th>11</Th>
									<Th>12 = (10+11)</Th>
									<Th>13 = (6+9+12)</Th>
									<Th>14 = (3-13)</Th>
								</tr>
							</thead>
							<tbody>
								{data?.items?.spj && Object.keys(data.items.spj).length > 0 ? (
									<>
										<RowBkulaporan bkuItems={data.items.spj?.['bku.001'] ?? []} bulan={bulan} />
										<RowBkulaporan
											bkuItems={data.items.spj?.['bku.002'] ?? []}
											bulan={bulan}
											hideKodeLevel={1}
											showJumlah
										/>

										<RowBkuPenerimaan bulan={bulan} sp2d={[...(data.items.spj?.['bku.003'] ?? [])]} />
										<RowBkuPegeluaran
											bku6={data.items.spj['bku.006']}
											bku7={data.items.spj['bku.007']}
											bku8={data.items.spj['bku.008']}
											bku9={data.items.spj['bku.009']}
											bku10={data.items.spj['bku.010']}
											bku11={data.items.spj['bku.011']}
											bulan={bulan}
										/>
									</>
								) : (
									<tr>
										<td
											className='border border-gray-300 p-4 text-center text-gray-500 print:border-black'
											colSpan={14}
										>
											Tidak ada data
										</td>
									</tr>
								)}
							</tbody>
						</table>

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
