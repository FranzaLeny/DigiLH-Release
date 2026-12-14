'use client';

import { id } from 'date-fns/locale';
import {
	BriefcaseIcon,
	ChevronRightIcon,
	ClockIcon,
	FileTextIcon,
	MessageSquareIcon,
	UsersIcon
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { PATHNAME as pengaduanPathname } from '@/features/layanan/pengaduan/constants';
import { useGetPengaduanList } from '@/features/layanan/pengaduan/hooks';
import { PATHNAME as pegawaiPathname } from '@/features/umum/pegawai/constants';
import { useGetPegawaiList } from '@/features/umum/pegawai/hooks';
import { PATHNAME as perjalanaDinasPathname } from '@/features/umum/perjalanan-dinas/constants';
import { useGetPerjalananDinasList } from '@/features/umum/perjalanan-dinas/hooks';
import { Link } from '@/shared/components/ui/link';
import { Calendar } from '@/shared/components/ui/shadcn/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { Skeleton } from '@/shared/components/ui/shadcn/skeleton';
import { APP_CONFIG } from '@/shared/config/app-config';
import { cn } from '@/shared/utils/css';
import { formatDate, formatDistanceToNow } from '@/shared/utils/date';

export const DashboardUmum = () => {
	const [time, setTime] = useState<Date | undefined>();

	useEffect(() => {
		const timer = setInterval(() => setTime(new Date()), 1000);
		return () => clearInterval(timer);
	}, []);

	const { data: pegawaiListData, isFetching: loadingPegawai } = useGetPegawaiList({ limit: 1 });
	const { data: pengaduanData, isFetching: loadingPengaduan } = useGetPengaduanList({ limit: 3 });
	const { data: pdinasData, isFetching: loadingPdinas } = useGetPerjalananDinasList({ limit: 3 });

	const activities = useMemo(() => {
		const list: {
			id: string;
			type: 'pengaduan' | 'spd';
			title: string;
			description: string;
			date: string;
			href: string;
		}[] = [];

		pengaduanData?.items?.forEach((item) => {
			list.push({
				id: item.id,
				type: 'pengaduan',
				title: item.namaPelapor,
				description: `Mengadukan di ${item.lokasi}`,
				date: item.updatedAt,
				href: `${pengaduanPathname}/${item.id}/view`
			});
		});

		pdinasData?.items?.forEach((item) => {
			list.push({
				id: item.id,
				type: 'spd',
				title: item.maksudPd,
				description: `Tujuan ${item.tempatTujuan}`,
				date: item.updatedAt,
				href: `${perjalanaDinasPathname}/${item.id}/view`
			});
		});

		return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
	}, [pengaduanData, pdinasData]);

	const stats = [
		{
			title: 'Total Pegawai',
			value: pegawaiListData?.meta?.total ?? 0,
			label: 'Pegawai terdaftar',
			icon: UsersIcon,
			color: 'text-blue-600',
			bg: 'from-blue-500/10 to-indigo-500/10',
			loading: loadingPegawai,
			href: pegawaiPathname
		},
		{
			title: 'Pengaduan',
			value: pengaduanData?.meta?.total ?? 0,
			label: 'Total laporan masuk',
			icon: MessageSquareIcon,
			color: 'text-emerald-600',
			bg: 'from-emerald-500/10 to-teal-500/10',
			loading: loadingPengaduan,
			href: pengaduanPathname
		},
		{
			title: 'Perjalanan Dinas',
			value: pdinasData?.meta?.total ?? 0,
			label: 'Total surat tugas',
			icon: BriefcaseIcon,
			color: 'text-orange-600',
			bg: 'from-orange-500/10 to-amber-500/10',
			loading: loadingPdinas,
			href: perjalanaDinasPathname
		}
	];

	return (
		<section className='@container flex w-full flex-col gap-6'>
			<div className='flex w-full flex-wrap gap-4 *:min-w-xs *:flex-1'>
				{stats.map((stat, i) => (
					<Link
						className='group transition-transform hover:scale-[1.02]'
						href={stat.href}
						key={i}
						prefetch={false}
					>
						<Card
							className={cn(
								'gap-3 overflow-hidden border-none bg-linear-to-br shadow-sm transition-all',
								stat.bg
							)}
						>
							<CardHeader className='flex flex-row items-center justify-between space-y-0'>
								<CardTitle className='text-sm font-bold'>{stat.title}</CardTitle>
								<stat.icon className={cn('h-4 w-4', stat.color)} />
							</CardHeader>
							<CardContent>
								{stat.loading ? (
									<Skeleton className='h-8 w-20' />
								) : (
									<div className='text-2xl font-bold'>{stat.value}</div>
								)}
								<p className='text-muted-foreground text-xs'>{stat.label}</p>
							</CardContent>
						</Card>
					</Link>
				))}
			</div>

			<div className='grid gap-4 @lg:grid-cols-[1fr_auto]'>
				<Card className='h-full @lg:flex @lg:h-96 @lg:flex-col @lg:overflow-hidden'>
					<CardHeader className='flex w-full flex-none flex-row items-center justify-between'>
						<div>
							<CardTitle>Ringkasan Aktivitas</CardTitle>
							<p className='text-muted-foreground text-xs'>{APP_CONFIG.organization}</p>
						</div>
						<div className='bg-muted flex items-center gap-2 rounded-lg px-3 py-1 font-mono text-sm'>
							<ClockIcon className='h-3 w-3' />
							{time ? formatDate(time, 'HH:mm:ss') : ''}
						</div>
					</CardHeader>
					<CardContent className='max-h-full grow overflow-auto px-2'>
						{loadingPengaduan || loadingPdinas ? (
							<div className='flex flex-col gap-4 p-4'>
								{[1, 2, 3, 4].map((i) => (
									<Skeleton className='h-12 w-full' key={i} />
								))}
							</div>
						) : activities.length > 0 ? (
							<div className='flex flex-col'>
								{activities.map((activity) => (
									<Link
										className='group hover:bg-muted/50 flex items-start gap-4 rounded-lg p-3 transition-colors'
										href={activity.href}
										key={activity.id}
										prefetch={false}
									>
										<div
											className={cn(
												'mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
												activity.type === 'pengaduan'
													? 'bg-emerald-500/10 text-emerald-600'
													: 'bg-orange-500/10 text-orange-600'
											)}
										>
											{activity.type === 'pengaduan' ? (
												<MessageSquareIcon className='h-4 w-4' />
											) : (
												<BriefcaseIcon className='h-4 w-4' />
											)}
										</div>
										<div className='flex-1 space-y-1'>
											<p className='line-clamp-1 text-sm leading-none font-medium md:line-clamp-2'>
												{activity.title}
											</p>
											<p className='text-muted-foreground line-clamp-1 text-xs md:line-clamp-2'>
												{activity.description}
											</p>
										</div>
										<div className='flex flex-col items-end gap-1'>
											<div className='text-muted-foreground text-[10px] whitespace-nowrap'>
												{formatDistanceToNow(activity.date)}
											</div>
											<ChevronRightIcon className='h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100' />
										</div>
									</Link>
								))}
							</div>
						) : (
							<div className='text-muted-foreground flex h-75 flex-col items-center justify-center gap-2 rounded-xl border border-dashed'>
								<FileTextIcon className='h-8 w-8 opacity-20' />
								<p>Belum ada aktivitas baru</p>
							</div>
						)}
					</CardContent>
				</Card>
				<div className='h-full'>
					<Calendar className='card h-full w-full' locale={id} mode='single' selected={new Date()} />
				</div>
			</div>
		</section>
	);
};
