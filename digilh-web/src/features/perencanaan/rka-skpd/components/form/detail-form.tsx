'use client';

import { ArrowLeftIcon, LockIcon, UsersIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/shared/components/ui/shadcn/button';
import { formatCurrency } from '@/shared/utils/number';
import type { RkaSkpdDetail } from '../../types';
import { PaguProgressBar, PaguSummaryCard } from '../common/pagu-summary-card';

type RkaSkpdDetailFormProps = { skpdData: RkaSkpdDetail; onClose?: () => void };

export const RkaSkpdDetailForm = ({ skpdData, onClose }: RkaSkpdDetailFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	const batasanPaguVal = skpdData.batasanPagu;
	const paguSubGiatVal = skpdData.paguSubGiat;
	const paguRincianVal = skpdData.paguRincian;

	const pctSubGiat = batasanPaguVal > 0 ? Math.min((paguSubGiatVal / batasanPaguVal) * 100, 100) : 0;
	const pctRincian = batasanPaguVal > 0 ? Math.min((paguRincianVal / batasanPaguVal) * 100, 100) : 0;

	return (
		<div className='space-y-6'>
			<div className='flex items-center gap-2'>
				<Button onClick={handleClose} size='sm' variant='outline'>
					<ArrowLeftIcon className='mr-1 h-4 w-4' />
					Kembali ke Daftar
				</Button>
			</div>

			<div className='grid gap-4 md:grid-cols-3'>
				<PaguSummaryCard
					iconClassName='text-primary'
					title='Batasan Pagu SKPD'
					value={formatCurrency(batasanPaguVal)}
				/>
				<PaguSummaryCard
					iconClassName='text-emerald-500'
					subtitle={`Terdistribusi: ${pctSubGiat.toFixed(1)}% dari batasan pagu`}
					title='Total Pagu Sub Kegiatan'
					value={formatCurrency(paguSubGiatVal)}
				/>
				<PaguSummaryCard
					iconClassName='text-blue-500'
					subtitle={`Terdistribusi: ${pctRincian.toFixed(1)}% dari batasan pagu`}
					title='Total Pagu Rincian Belanja'
					value={formatCurrency(paguRincianVal)}
				/>
			</div>

			{/* Progress Bars */}
			<div className='card space-y-6 p-6'>
				<h3 className='border-b pb-2 text-sm font-semibold'>Visual Progress Alokasi Anggaran</h3>

				<PaguProgressBar
					barClassName='bg-emerald-500'
					label='Pagu Sub Kegiatan terhadap Batasan Pagu SKPD'
					percentage={pctSubGiat}
				/>
				<PaguProgressBar
					barClassName='bg-blue-500'
					label='Pagu Rincian Belanja terhadap Batasan Pagu SKPD'
					percentage={pctRincian}
				/>
			</div>

			{/* Detail Informasi */}
			<div className='grid gap-4 md:grid-cols-2'>
				<div className='card space-y-4 p-6'>
					<h3 className='flex items-center gap-2 border-b pb-2 text-sm font-semibold'>
						<LockIcon className='h-4 w-4' />
						Status Kunci Sub Kegiatan
					</h3>
					<div className='space-y-3 text-sm'>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>Total Sub Kegiatan:</span>
							<span className='font-semibold'>{skpdData.jumlahSubGiat}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>Sub Kegiatan Terbuka:</span>
							<span className='font-semibold text-emerald-600'>{skpdData.subGiatTerbuka}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>Sub Kegiatan Rincian Terbuka:</span>
							<span className='font-semibold text-blue-600'>{skpdData.subGiatRinciTerbuka}</span>
						</div>
					</div>
				</div>

				<div className='card space-y-4 p-6'>
					<h3 className='flex items-center gap-2 border-b pb-2 text-sm font-semibold'>
						<UsersIcon className='h-4 w-4' />
						Informasi TAPD
					</h3>
					<div className='space-y-3 text-sm'>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>ID Penugasan TAPD:</span>
							<span className='font-mono text-xs'>{skpdData.tapdId || 'Belum di-assign'}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>Tahun Anggaran:</span>
							<span className='font-semibold'>{skpdData.tahun}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-muted-foreground'>Kode SKPD:</span>
							<span className='font-semibold'>{skpdData.kodeSkpd}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
