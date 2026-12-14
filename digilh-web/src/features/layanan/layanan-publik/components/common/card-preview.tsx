'use client';

import {
	ArrowRightIcon,
	CheckCircle2Icon,
	ClockIcon,
	ExternalLinkIcon,
	FileTextIcon,
	InfoIcon,
	UsersIcon
} from 'lucide-react';

import { Button } from '@/shared/components/ui/shadcn/button';
import type { LayananPublikRow } from '../../types';

export const LayananPublikCardPreview = ({ data }: { data: Partial<LayananPublikRow> }) => {
	const nama = data.nama || 'Nama Layanan Publik';
	const deskripsi =
		data.deskripsi || 'Deskripsi singkat standar pelayanan publik dan fungsinya bagi masyarakat...';

	return (
		<div className='border-border/70 bg-card flex flex-col justify-between rounded-xl border p-6 shadow-2xs transition-all'>
			<div>
				<h3 className='text-foreground text-base leading-snug font-bold'>{nama}</h3>
				<p className='text-muted-foreground mt-2.5 text-xs leading-relaxed'>{deskripsi}</p>
			</div>

			<div className='border-border/60 mt-6 space-y-3 border-t pt-4 text-xs'>
				{data.sasaran && (
					<div className='text-muted-foreground'>
						<div className='flex items-center gap-1.5'>
							<UsersIcon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
							<span>Sasaran:</span>
						</div>
						<p className='text-foreground text-[11px] font-medium'>{data.sasaran}</p>
					</div>
				)}

				{data.waktuProses && (
					<div className='text-muted-foreground flex items-center justify-between'>
						<span className='flex items-center gap-1.5'>
							<ClockIcon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
							<span>Waktu Proses:</span>
						</span>
						<span className='text-[11px] font-semibold text-emerald-800 dark:text-emerald-400'>
							{data.waktuProses}
						</span>
					</div>
				)}

				{data.persyaratan && data.persyaratan.length > 0 && (
					<div className='text-muted-foreground flex items-center justify-between'>
						<span className='flex items-center gap-1.5'>
							<FileTextIcon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
							<span>Persyaratan:</span>
						</span>
						<span className='text-foreground text-[11px] font-medium'>
							{data.persyaratan.length} Dokumen
						</span>
					</div>
				)}

				{data.prosedur && data.prosedur.length > 0 && (
					<div className='text-muted-foreground flex items-center justify-between'>
						<span className='flex items-center gap-1.5'>
							<CheckCircle2Icon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
							<span>Tahapan:</span>
						</span>
						<span className='text-foreground text-[11px] font-medium'>
							{data.prosedur.length} Langkah
						</span>
					</div>
				)}

				<div className='pt-2'>
					<Button
						className='w-full rounded-lg border-emerald-800/30 bg-emerald-50/50 text-xs font-semibold text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300'
						size='sm'
						type='button'
						variant='outline'
					>
						{data.url ? (
							<>
								<span>{data.actionLabel || 'Akses Layanan Sekarang'}</span>
								{data.url.startsWith('http') ? (
									<ExternalLinkIcon className='ml-1.5 h-3.5 w-3.5' />
								) : (
									<ArrowRightIcon className='ml-1.5 h-3.5 w-3.5' />
								)}
							</>
						) : (
							<>
								<InfoIcon className='mr-1.5 h-3.5 w-3.5' />
								<span>{data.actionLabel || 'Lihat Syarat & Alur Layanan'}</span>
							</>
						)}
					</Button>
				</div>
			</div>
		</div>
	);
};
