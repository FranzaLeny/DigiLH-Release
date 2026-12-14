'use client';

import type { RkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { cn } from '@/shared/utils/css';
import { formatMonth } from '@/shared/utils/date';
import { formatCurrency } from '@/shared/utils/number';

type SubGiatSummaryProps = { subGiat: RkaSubGiat; totalRincian: number; totalRincianMurni: number };

export const SubGiatSummary = ({
	subGiat,
	totalRincian,
	totalRincianMurni
}: SubGiatSummaryProps) => {
	const isPerubahan = subGiat.rkaJadwal?.isPerubahan === 1;
	const paguValidasi = Number(subGiat.pagu) || 0;
	const paguMurni = Number(subGiat.paguMurni) || 0;
	const selisihPagu = paguValidasi - totalRincian;
	const selisihPerubahan = totalRincian - totalRincianMurni;

	return (
		<section className='grid gap-4 lg:grid-cols-12'>
			<Card className='lg:col-span-7'>
				<CardHeader className='pb-3'>
					<div className='flex flex-wrap items-center justify-between gap-2'>
						<CardTitle className='text-base font-semibold'>
							{subGiat.kodeSubGiat} - {subGiat.namaSubGiat}
						</CardTitle>
						<div className='flex flex-wrap items-center gap-1.5'>
							{subGiat.rkaJadwal && (
								<Badge variant='outline'>
									{subGiat.rkaJadwal.namaSubTahap} ({subGiat.rkaJadwal.tahun})
								</Badge>
							)}
							{isPerubahan && <Badge variant='secondary'>Jadwal Perubahan</Badge>}
						</div>
					</div>
				</CardHeader>
				<CardContent className='grid gap-2 text-xs sm:grid-cols-2'>
					<div>
						<span className='text-muted-foreground block'>SKPD / Unit</span>
						<span className='font-medium'>{subGiat.namaSubSkpd || subGiat.namaSkpd || '-'}</span>
					</div>
					<div>
						<span className='text-muted-foreground block'>Waktu Pelaksanaan</span>
						<span className='font-medium'>
							{formatMonth(subGiat.waktuAwal)} s.d. {formatMonth(subGiat.waktuAkhir)}{' '}
							{subGiat.rkaJadwal?.tahun}
						</span>
					</div>
					<div>
						<span className='text-muted-foreground block'>Program</span>
						<span className='font-medium'>
							{subGiat.kodeProgram} - {subGiat.namaProgram}
						</span>
					</div>
					<div>
						<span className='text-muted-foreground block'>Kegiatan</span>
						<span className='font-medium'>
							{subGiat.kodeGiat} - {subGiat.namaGiat}
						</span>
					</div>
					{subGiat.rkaSubGiatDana && subGiat.rkaSubGiatDana.length > 0 && (
						<div className='sm:col-span-2'>
							<span className='text-muted-foreground mb-1 block'>Sumber Dana</span>
							<div className='flex flex-wrap gap-1.5'>
								{subGiat.rkaSubGiatDana.map((dana) => (
									<Badge className='font-normal' key={dana.id} variant='outline'>
										{dana.nama}: {formatCurrency(dana.pagu)}
									</Badge>
								))}
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			<div
				className={cn(
					'grid gap-3 lg:col-span-5',
					isPerubahan ? 'sm:grid-cols-2' : 'sm:grid-cols-3 lg:grid-cols-1'
				)}
			>
				<Card>
					<CardContent className='pt-4 pb-3'>
						<span className='text-muted-foreground text-xs'>Pagu Validasi</span>
						<div className='mt-0.5 text-lg font-bold'>{formatCurrency(paguValidasi)}</div>
						{isPerubahan && (
							<div className='text-muted-foreground mt-0.5 text-[11px]'>
								Pagu Murni: {formatCurrency(paguMurni)}
							</div>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardContent className='pt-4 pb-3'>
						<span className='text-muted-foreground text-xs'>Total Rincian Belanja</span>
						<div className='mt-0.5 text-lg font-bold'>{formatCurrency(totalRincian)}</div>
						{isPerubahan && (
							<div className='text-muted-foreground mt-0.5 text-[11px]'>
								Rincian Murni: {formatCurrency(totalRincianMurni)}
							</div>
						)}
					</CardContent>
				</Card>

				<Card className={cn(isPerubahan && 'sm:col-span-2')}>
					<CardContent className='pt-4 pb-3'>
						<div className='flex flex-wrap items-center justify-between gap-2'>
							<div>
								<span className='text-muted-foreground text-xs'>Selisih Pagu</span>
								<div
									className={cn(
										'mt-0.5 text-lg font-bold',
										selisihPagu < 0 ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400'
									)}
								>
									{formatCurrency(selisihPagu)}
								</div>
							</div>
							{isPerubahan && (
								<div className='text-right'>
									<span className='text-muted-foreground text-xs'>Selisih Perubahan</span>
									<div
										className={cn(
											'mt-0.5 text-sm font-semibold',
											selisihPerubahan > 0
												? 'text-emerald-600 dark:text-emerald-400'
												: selisihPerubahan < 0
													? 'text-amber-600 dark:text-amber-400'
													: ''
										)}
									>
										{selisihPerubahan > 0 ? '+' : ''}
										{formatCurrency(selisihPerubahan)}
									</div>
								</div>
							)}
						</div>
					</CardContent>
				</Card>
			</div>
		</section>
	);
};
