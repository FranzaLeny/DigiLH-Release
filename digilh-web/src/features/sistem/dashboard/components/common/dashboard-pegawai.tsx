'use client';

import {
	AlertCircleIcon,
	CalendarDaysIcon,
	CheckCircle2Icon,
	ClockIcon,
	DownloadIcon,
	ExternalLinkIcon,
	FileTextIcon,
	MapPinIcon,
	SmartphoneIcon
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import type { MePegawai } from '@/features/sistem/auth/types';
import { useGetPresensiLogs, useGetPresensiReportBulanan } from '@/features/umum/presensi/hooks';
import { getVerificationLabel } from '@/features/umum/presensi/service';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { Skeleton } from '@/shared/components/ui/shadcn/skeleton';
import { APP_DOWNLOAD_URL } from '@/shared/config/app-config';
import { cn } from '@/shared/utils/css';
import { formatDate } from '@/shared/utils/date';

type DashboardPegawaiProps = { pegawai: MePegawai };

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

export const DashboardPegawai = ({ pegawai }: DashboardPegawaiProps) => {
	const [time, setTime] = useState<Date | undefined>();

	useEffect(() => {
		const timer = setInterval(() => setTime(new Date()), 1000);
		return () => clearInterval(timer);
	}, []);

	const now = new Date();
	const curMonth = now.getMonth() + 1;
	const curYear = now.getFullYear();

	const { data: reportBulanan, isFetching: loadingReport } = useGetPresensiReportBulanan(
		{ skpdId: pegawai.skpdId, bulan: curMonth, tahun: curYear, pegawaiId: pegawai.id },
		{ enabled: !!pegawai.skpdId }
	);

	const { data: logsData, isFetching: loadingLogs } = useGetPresensiLogs(
		{ pegawaiId: pegawai.id, tanggal: formatDate(now, 'yyyy-MM-dd') },
		{ refetchInterval: 60000, refetchOnMount: true, refetchOnWindowFocus: true }
	);

	const pegawaiReport = useMemo(() => {
		if (!reportBulanan?.presensiPegawai) return null;
		return reportBulanan.presensiPegawai.find((p) => p.pegawaiId === pegawai.id);
	}, [reportBulanan, pegawai.id]);

	const stats = useMemo(() => {
		let totalHadir = 0;
		let totalTidakLengkap = 0;
		let totalJamKerjaMilidetik = 0;

		if (pegawaiReport) {
			const logs = pegawaiReport.presensiLogs || {};
			for (const dateStr in logs) {
				const dayLogs = logs[dateStr];
				const hasMasuk = !!dayLogs.masuk;
				const hasPulang = !!dayLogs.pulang;

				if (hasMasuk) {
					totalHadir++;
				}

				if ((hasMasuk && !hasPulang) || (!hasMasuk && hasPulang)) {
					totalTidakLengkap++;
				}

				if (dayLogs.masuk && dayLogs.pulang) {
					const tMasuk = new Date(dayLogs.masuk.waktu).getTime();
					const tPulang = new Date(dayLogs.pulang.waktu).getTime();
					if (tPulang > tMasuk) {
						totalJamKerjaMilidetik += tPulang - tMasuk;
					}
				}
			}
		}

		const totalJamKerja = (totalJamKerjaMilidetik / (1000 * 60 * 60)).toFixed(1);

		return { totalHadir, totalTidakLengkap, totalJamKerja };
	}, [pegawaiReport]);

	const todayLogs = useMemo(() => {
		if (!logsData?.items) return [];
		const todayStr = formatDate(new Date(), 'yyyy-MM-dd');
		return logsData.items.filter((log) => log.waktu.startsWith(todayStr));
	}, [logsData]);

	const calendarDays = useMemo(() => {
		const year = curYear;
		const month = curMonth;

		const firstDayIndex = new Date(year, month - 1, 1).getDay(); // 0 = Sun, 1 = Mon ...
		const totalDays = new Date(year, month, 0).getDate();

		const days = [];

		for (let i = 0; i < firstDayIndex; i++) {
			days.push({ day: null, isDummy: true, status: 'empty', isWeekend: false, dateStr: '' });
		}

		for (let d = 1; d <= totalDays; d++) {
			const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
			const dayLogs = pegawaiReport?.presensiLogs?.[dateStr];
			const dayOfWeek = new Date(year, month - 1, d).getDay();
			const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

			let status: 'complete' | 'incomplete' | 'empty' = 'empty';

			if (dayLogs) {
				const hasMasuk = !!dayLogs.masuk;
				const hasPulang = !!dayLogs.pulang;
				if (hasMasuk && hasPulang) {
					status = 'complete';
				} else if (hasMasuk || hasPulang) {
					status = 'incomplete';
				}
			}

			days.push({ day: d, isDummy: false, status, isWeekend, dateStr });
		}

		return days;
	}, [curMonth, curYear, pegawaiReport]);

	const formatTipeLabel = (tipe: string) => {
		switch (tipe) {
			case 'masuk':
				return 'Masuk';
			case 'pulang':
				return 'Pulang';
			case 'mulai-istirahat':
				return 'Mulai Istirahat';
			case 'selesai-istirahat':
				return 'Selesai Istirahat';
			default:
				return tipe;
		}
	};

	return (
		<section className='@container flex w-full flex-col gap-6'>
			{/* Banner Unduh Aplikasi Presensi Mobile */}
			<Card className='border-primary/20 from-primary/5 via-primary/10 bg-linear-to-r to-transparent shadow-sm'>
				<CardContent className='flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between'>
					<div className='flex items-center gap-3'>
						<div className='bg-primary/15 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg'>
							<SmartphoneIcon className='size-5' />
						</div>
						<div>
							<h2 className='text-sm font-bold'>Aplikasi Presensi Mobile</h2>
							<p className='text-muted-foreground text-xs'>
								Unduh aplikasi presensi terbaru untuk melakukan absensi langsung melalui perangkat Anda.
							</p>
						</div>
					</div>
					<Button
						className='shrink-0'
						nativeButton={false}
						render={
							<a
								aria-label='Unduh Aplikasi Presensi (buka di tab baru)'
								href={APP_DOWNLOAD_URL}
								rel='noopener noreferrer'
								target='_blank'
							/>
						}
						size='sm'
					>
						<DownloadIcon className='size-4' />
						Unduh Aplikasi Presensi
						<ExternalLinkIcon className='size-3.5 opacity-80' />
					</Button>
				</CardContent>
			</Card>

			{/* Stats Cards Section dengan support Dark Mode penuh */}
			<div className='flex w-full flex-wrap gap-4 *:min-w-xs *:flex-1'>
				{/* Card Hari Hadir */}
				<Card className='overflow-hidden border-none bg-linear-to-br from-emerald-500/10 to-teal-500/10 shadow-sm transition-all duration-200 hover:scale-[1.02] dark:from-emerald-500/20 dark:to-teal-500/20'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-bold text-emerald-800 dark:text-emerald-300'>
							Hari Hadir
						</CardTitle>
						<CheckCircle2Icon className='h-5 w-5 text-emerald-600 dark:text-emerald-400' />
					</CardHeader>
					<CardContent>
						{loadingReport ? (
							<Skeleton className='h-8 w-20 bg-emerald-200/50' />
						) : (
							<div className='text-3xl font-bold text-emerald-950 dark:text-emerald-50'>
								{stats.totalHadir} Hari
							</div>
						)}
						<p className='mt-1 text-xs text-emerald-700 dark:text-emerald-400'>
							Kehadiran terisi lengkap di bulan ini
						</p>
					</CardContent>
				</Card>

				{/* Card Absen Tidak Lengkap */}
				<Card className='overflow-hidden border-none bg-linear-to-br from-rose-500/10 to-red-500/10 shadow-sm transition-all duration-200 hover:scale-[1.02] dark:from-rose-500/20 dark:to-red-500/20'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-bold text-rose-800 dark:text-rose-300'>
							Absen Tidak Lengkap
						</CardTitle>
						<AlertCircleIcon className='h-5 w-5 text-rose-600 dark:text-rose-400' />
					</CardHeader>
					<CardContent>
						{loadingReport ? (
							<Skeleton className='h-8 w-20 bg-rose-200/50' />
						) : (
							<div className='text-3xl font-bold text-rose-950 dark:text-rose-50'>
								{stats.totalTidakLengkap} Hari
							</div>
						)}
						<p className='mt-1 text-xs text-rose-700 dark:text-rose-400'>
							Hanya melakukan absen Masuk/Pulang saja
						</p>
					</CardContent>
				</Card>

				<Card className='overflow-hidden border-none bg-linear-to-br from-blue-500/10 to-indigo-500/10 shadow-sm transition-all duration-200 hover:scale-[1.02] dark:from-blue-500/20 dark:to-indigo-500/20'>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-bold text-blue-800 dark:text-blue-300'>
							Total Jam Kerja
						</CardTitle>
						<ClockIcon className='h-5 w-5 text-blue-600 dark:text-blue-400' />
					</CardHeader>
					<CardContent>
						{loadingReport ? (
							<Skeleton className='h-8 w-20 bg-blue-200/50' />
						) : (
							<div className='text-3xl font-bold text-blue-950 dark:text-blue-50'>
								{stats.totalJamKerja} Jam
							</div>
						)}
						<p className='mt-1 text-xs text-blue-700 dark:text-blue-400'>
							Akumulasi jam kerja bulan berjalan
						</p>
					</CardContent>
				</Card>
			</div>

			{/* Main Grid: Aktivitas Hari Ini & Kalender */}
			<div className='grid gap-6 @2xl:grid-cols-[1fr_400px]'>
				{/* Kolom Aktivitas Hari Ini (Kiri) */}
				<Card className='flex h-105 flex-col overflow-hidden'>
					<CardHeader className='flex flex-initial flex-row items-center justify-between border-b pb-4'>
						<div>
							<CardTitle className='text-base font-bold'>Aktivitas Absen Hari Ini</CardTitle>
							<p className='text-muted-foreground mt-0.5 text-xs'>Log presensi Anda pada hari ini</p>
						</div>
						<div className='bg-muted flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-xs'>
							<ClockIcon className='text-muted-foreground h-3.5 w-3.5' />
							{time ? formatDate(time, 'HH:mm:ss') : ''}
						</div>
					</CardHeader>
					<CardContent className='flex-1 overflow-y-auto p-4'>
						{loadingLogs ? (
							<div className='space-y-3'>
								{[1, 2, 3].map((i) => (
									<Skeleton className='h-16 w-full' key={i} />
								))}
							</div>
						) : todayLogs.length > 0 ? (
							<div className='relative space-y-6 border-l border-slate-200 py-2 pl-4 dark:border-slate-800'>
								{todayLogs.map((log) => {
									const isLuar = log.isLuarRadius === 1;
									const statusText = getVerificationLabel(log.status);
									return (
										<div className='relative' key={log.id}>
											{/* Dot Indicator */}
											<span
												className={cn(
													'absolute top-1.5 -left-5.25 size-2.5 rounded-full border-2 border-white dark:border-slate-900',
													log.tipe === 'masuk'
														? 'bg-emerald-500'
														: log.tipe === 'pulang'
															? 'bg-indigo-500'
															: 'bg-amber-500'
												)}
											/>

											<div className='flex flex-col gap-1.5 rounded-lg border bg-slate-50/50 p-3 transition-all hover:bg-slate-50 dark:bg-slate-900/40 dark:hover:bg-slate-900/80'>
												<div className='flex items-center justify-between'>
													<span className='text-foreground text-xs font-bold tracking-wide uppercase'>
														Absen {formatTipeLabel(log.tipe)}
													</span>
													<span className='rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300'>
														{formatDate(log.waktu, 'HH:mm:ss')}
													</span>
												</div>
												<div className='text-muted-foreground flex flex-wrap gap-2 text-[10px]'>
													{isLuar ? (
														<Badge
															className='gap-1 border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300'
															variant='outline'
														>
															<MapPinIcon className='size-2.5' /> Luar Radius
														</Badge>
													) : (
														<Badge
															className='gap-1 border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
															variant='outline'
														>
															<MapPinIcon className='size-2.5' /> Dalam Radius
														</Badge>
													)}
													<Badge
														className={cn(
															'border',
															log.status === 11
																? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
																: log.status === 1
																	? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300'
																	: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300'
														)}
														variant='outline'
													>
														{statusText}
													</Badge>
												</div>
												{log.keterangan && (
													<p className='mt-0.5 rounded border border-dashed border-slate-200 bg-white p-1.5 text-[10px] text-slate-500 italic dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'>
														"{log.keterangan}"
													</p>
												)}
											</div>
										</div>
									);
								})}
							</div>
						) : (
							<div className='text-muted-foreground flex h-full flex-col items-center justify-center gap-2'>
								<FileTextIcon className='h-8 w-8 opacity-20' />
								<p className='text-xs italic'>Belum ada aktivitas absen hari ini</p>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Kolom Kalender Kehadiran (Kanan) */}
				<Card className='flex h-105 flex-col'>
					<CardHeader className='border-b pb-4'>
						<CardTitle className='flex items-center gap-2 text-base font-bold'>
							<CalendarDaysIcon className='size-4 text-blue-600 dark:text-blue-400' />
							Kalender Kehadiran Bulanan
						</CardTitle>
						<p className='text-muted-foreground mt-0.5 text-xs'>
							Status absensi di bulan {BULAN_LABELS[curMonth - 1]} {curYear}
						</p>
					</CardHeader>
					<CardContent className='flex flex-1 flex-col justify-between p-4'>
						{/* Grid Kalender */}
						<div className='grid grid-cols-7 gap-1.5'>
							{/* Nama Hari */}
							{['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((h) => (
								<div className='text-muted-foreground pb-1 text-center text-[10px] font-bold' key={h}>
									{h}
								</div>
							))}

							{loadingReport
								? Array.from({ length: 35 }).map((_, i) => (
										<Skeleton className='h-8 w-full rounded-md' key={i} />
									))
								: calendarDays.map((d, index) => {
										if (d.isDummy) {
											return <div key={`dummy-${index}`} />;
										}

										let statusBg =
											'bg-slate-50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800';
										let titleText = `Tanggal ${d.day}: Belum ada absen`;

										if (d.status === 'complete') {
											statusBg = 'bg-emerald-500 text-white font-bold shadow-sm shadow-emerald-500/20';
											titleText = `Tanggal ${d.day}: Absen Lengkap`;
										} else if (d.status === 'incomplete') {
											statusBg = 'bg-rose-500 text-white font-bold shadow-sm shadow-rose-500/20';
											titleText = `Tanggal ${d.day}: Absen Tidak Lengkap`;
										} else if (d.isWeekend) {
											statusBg =
												'bg-slate-100/50 dark:bg-slate-950/50 text-slate-300 dark:text-slate-600 border border-dashed border-slate-200 dark:border-slate-900';
											titleText = `Tanggal ${d.day}: Akhir Pekan`;
										}

										return (
											<div
												className={cn(
													'flex h-8 cursor-default items-center justify-center rounded-md text-xs transition-all',
													statusBg
												)}
												key={`day-${d.day}`}
												title={titleText}
											>
												{d.day}
											</div>
										);
									})}
						</div>

						<div className='text-muted-foreground mt-4 flex items-center justify-between gap-2 border-t pt-3 text-[10px]'>
							<div className='flex items-center gap-1.5'>
								<span className='size-2.5 rounded bg-emerald-500 shadow-xs' />
								<span>Lengkap</span>
							</div>
							<div className='flex items-center gap-1.5'>
								<span className='size-2.5 rounded bg-rose-500 shadow-xs' />
								<span>Tidak Lengkap</span>
							</div>
							<div className='flex items-center gap-1.5'>
								<span className='size-2.5 rounded border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900' />
								<span>Belum Absen / Libur</span>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</section>
	);
};
