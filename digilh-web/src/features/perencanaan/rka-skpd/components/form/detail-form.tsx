'use client';

import { ArrowLeftIcon, LockIcon, UsersIcon, WalletIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/shared/components/ui/shadcn/button';
import { formatCurrency } from '@/shared/utils/number';
import type { RkaSkpdDetail } from '../../types';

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
				<div className='bg-card space-y-2 rounded-lg border p-4 shadow-sm'>
					<div className='text-muted-foreground flex items-center justify-between text-xs font-medium uppercase'>
						<span>Batasan Pagu SKPD</span>
						<WalletIcon className='text-primary h-4 w-4' />
					</div>
					<div className='text-card-foreground text-lg font-bold'>{formatCurrency(batasanPaguVal)}</div>
				</div>

				<div className='bg-card space-y-2 rounded-lg border p-4 shadow-sm'>
					<div className='text-muted-foreground flex items-center justify-between text-xs font-medium uppercase'>
						<span>Total Pagu Sub Kegiatan</span>
						<WalletIcon className='h-4 w-4 text-emerald-500' />
					</div>
					<div className='text-card-foreground text-lg font-bold'>{formatCurrency(paguSubGiatVal)}</div>
					<div className='text-muted-foreground text-xs'>
						Terdistribusi: {pctSubGiat.toFixed(1)}% dari batasan pagu
					</div>
				</div>

				<div className='bg-card space-y-2 rounded-lg border p-4 shadow-sm'>
					<div className='text-muted-foreground flex items-center justify-between text-xs font-medium uppercase'>
						<span>Total Pagu Rincian Belanja</span>
						<WalletIcon className='h-4 w-4 text-blue-500' />
					</div>
					<div className='text-card-foreground text-lg font-bold'>{formatCurrency(paguRincianVal)}</div>
					<div className='text-muted-foreground text-xs'>
						Terdistribusi: {pctRincian.toFixed(1)}% dari batasan pagu
					</div>
				</div>
			</div>

			{/* Progress Bars */}
			<div className='bg-card space-y-6 rounded-lg border p-6 shadow-sm'>
				<h3 className='border-b pb-2 text-sm font-semibold'>Visual Progress Alokasi Anggaran</h3>

				<div className='space-y-2'>
					<div className='flex justify-between text-xs font-medium'>
						<span>Pagu Sub Kegiatan terhadap Batasan Pagu SKPD</span>
						<span>{pctSubGiat.toFixed(1)}%</span>
					</div>
					<div className='bg-muted h-3 w-full overflow-hidden rounded-full'>
						<div
							className='h-full rounded-full bg-emerald-500 transition-all duration-500'
							style={{ width: `${pctSubGiat}%` }}
						/>
					</div>
				</div>

				<div className='space-y-2'>
					<div className='flex justify-between text-xs font-medium'>
						<span>Pagu Rincian Belanja terhadap Batasan Pagu SKPD</span>
						<span>{pctRincian.toFixed(1)}%</span>
					</div>
					<div className='bg-muted h-3 w-full overflow-hidden rounded-full'>
						<div
							className='h-full rounded-full bg-blue-500 transition-all duration-500'
							style={{ width: `${pctRincian}%` }}
						/>
					</div>
				</div>
			</div>

			{/* Detail Informasi */}
			<div className='grid gap-4 md:grid-cols-2'>
				<div className='bg-card space-y-4 rounded-lg border p-6 shadow-sm'>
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

				<div className='bg-card space-y-4 rounded-lg border p-6 shadow-sm'>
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
