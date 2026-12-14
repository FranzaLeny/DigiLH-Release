'use client';

import { useSession } from '@/features/sistem/auth/service';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { StatusBadge } from '@/shared/components/ui/status';
import { formatLongDate } from '@/shared/utils/date';
import { getPengaduanActions } from '../../service';
import type { Pengaduan } from '../../types';
import { DetailPengaduan } from '../common/detail';

export const ViewForm = ({ data }: { data: Pengaduan; onClose?: () => void }) => {
	const { data: session } = useSession();
	const userRole = session?.user?.role;
	const actions = getPengaduanActions({ status: data.status, userRole });
	const canEdit = actions.has('edit');

	return (
		<>
			<section className='print:hidden'>
				<div className='card'>
					<div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
						<div className='space-y-1'>
							<h3 className='leading-none font-bold tracking-tight'>Status Pengaduan</h3>
							<p className='text-muted-foreground text-sm'>
								Dibuat pada{' '}
								{new Date(data.createdAt).toLocaleString('id-ID', {
									dateStyle: 'long',
									timeStyle: 'short'
								})}
							</p>
						</div>
						<div className='flex items-center gap-4'>
							<StatusBadge status={data.status} />
							<Button
								nativeButton={false}
								render={<Link href={'/layanan/pengaduan'} prefetch={false} />}
								size='sm'
								variant='destructive'
							>
								Kembali
							</Button>
							{canEdit && (
								<Button
									nativeButton={false}
									render={<Link href={`/layanan/pengaduan/${data.id}/edit`} prefetch={false} />}
									size='sm'
								>
									Tindak Lanjut
								</Button>
							)}
						</div>
					</div>

					{(data.uraianTindakan || data.jenisTindakan || data.waktuTindakan) && (
						<div className='mt-6 border-t pt-4'>
							<h4 className='mb-2 text-sm font-bold'>Riwayat Tindakan</h4>
							<div className='grid gap-4 sm:grid-cols-3'>
								{data.jenisTindakan && (
									<div className='grid gap-1'>
										<span className='text-muted-foreground text-xs font-medium'>Jenis Tindakan</span>
										<p className='text-sm'>{data.jenisTindakan}</p>
									</div>
								)}
								{data.waktuTindakan && data.tanggalTindakan && (
									<div className='grid gap-1'>
										<span className='text-muted-foreground text-xs font-medium'>Waktu Tindakan</span>
										<p className='text-sm'>
											{formatLongDate(data.tanggalTindakan)}, {data.waktuTindakan} WITA
										</p>
									</div>
								)}
								{data.uraianTindakan && (
									<div className='grid gap-1 sm:col-span-3'>
										<span className='text-muted-foreground text-xs font-medium'>Uraian Tindakan</span>
										<p className='text-sm'>{data.uraianTindakan}</p>
									</div>
								)}
							</div>
						</div>
					)}
				</div>
			</section>

			<section>
				<DetailPengaduan data={data} />
			</section>
		</>
	);
};
