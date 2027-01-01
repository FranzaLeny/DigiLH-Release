import { AlertTriangle, CheckCircle2, InfoIcon, PencilLine } from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { TabsContent } from '@/shared/components/ui/tabs';
import { STATUS } from '@/shared/constants/status';
import { PATHNAME } from '../../constants';
import type { PelaksanaAktif, PerjalananDinas } from '../../types';
import type { PageTabs } from './preview-print-settings-sheet';

type PreviewInfoTabProps = {
	data: PerjalananDinas;
	overlapItems: PelaksanaAktif[];
	canEdit: boolean;
	hasSpd: boolean;
	onSelectTab: (tab: PageTabs) => void;
};

export const PreviewInfoTab = ({
	data,
	overlapItems,
	canEdit,
	hasSpd,
	onSelectTab
}: PreviewInfoTabProps) => {
	const hasOverlap = overlapItems.length > 0;

	return (
		<TabsContent className='mx-auto my-2 w-full max-w-3xl space-y-4 print:hidden' value='info'>
			<div className='card p-4'>
				<div className='flex items-start gap-3'>
					{hasOverlap ? (
						<AlertTriangle className='text-destructive mt-0.5 size-5 shrink-0' />
					) : (
						<CheckCircle2 className='mt-0.5 size-5 shrink-0 text-emerald-600' />
					)}
					<div className='min-w-0 flex-1 space-y-2'>
						<div>
							<h3
								className={`text-sm font-semibold ${hasOverlap ? 'text-destructive' : 'text-foreground'}`}
							>
								{hasOverlap
									? `Peringatan Tumpang Tindih Jadwal (${overlapItems.length})`
									: 'Tidak Ada Jadwal Tumpang Tindih'}
							</h3>
							<p className='text-muted-foreground text-xs'>
								{hasOverlap
									? 'Ditemukan pegawai yang sedang atau akan melakukan perjalanan dinas lain pada periode ini.'
									: 'Seluruh pelaksana pada perjalanan dinas ini tidak memiliki bentrok jadwal lain.'}
							</p>
						</div>

						{hasOverlap && (
							<div className='space-y-2 pt-1'>
								{overlapItems.map((item) => (
									<div
										className='border-destructive/20 bg-destructive/5 rounded-md border p-3'
										key={`${item.pegawaiId}-${item.id}`}
									>
										<p className='text-sm font-semibold'>{item.nama}</p>
										<div className='text-muted-foreground mt-1 space-y-0.5 text-xs'>
											<p>
												<span className='font-medium'>Maksud:</span> {item.maksudPd}
											</p>
											<p>
												<span className='font-medium'>Tujuan:</span> {item.tempatTujuan}
											</p>
											<p>
												<span className='font-medium'>Periode:</span> {item.tanggalBerangkat} s/d{' '}
												{item.tanggalPulang}
											</p>
										</div>
									</div>
								))}
								{canEdit && (
									<div className='pt-1'>
										<Button
											nativeButton={false}
											render={<Link href={`${PATHNAME}/${data.id}/edit`} prefetch={false} />}
											size='sm'
											variant='outline'
										>
											<PencilLine className='size-4' />
											Ubah Perjalanan Dinas
										</Button>
									</div>
								)}
							</div>
						)}
					</div>
				</div>
			</div>

			<div className='card p-4'>
				<div className='flex items-start gap-3'>
					<InfoIcon className='text-primary mt-0.5 size-5 shrink-0' />
					<div className='space-y-2 text-sm'>
						<h3 className='font-semibold'>Dasar Peraturan Format Dokumen</h3>
						<p className='text-muted-foreground text-xs leading-relaxed'>
							Format Surat Tugas (ST) dan Surat Perjalanan Dinas (SPD) pada halaman ini mengacu pada{' '}
							<span className='text-foreground font-medium'>
								Peraturan Bupati Lembata Nomor 42 Tahun 2025
							</span>{' '}
							tentang Perjalanan Dinas Jabatan bagi Pejabat Negara, Pejabat Daerah, dan Pegawai Aparatur
							Sipil Negara (Lampiran I.c dan Lampiran I.d), yang mencabut Peraturan Bupati Lembata Nomor 35
							Tahun 2024.
						</p>
						<p className='bg-muted/60 text-foreground/90 rounded-md border px-3 py-2 text-xs leading-relaxed'>
							Apabila terdapat perubahan format dokumen berdasarkan peraturan terbaru yang mencabut
							Peraturan Bupati Lembata Nomor 42 Tahun 2025 sehingga peraturan ini tidak berlaku lagi, mohon
							kepada pegawai/pengguna untuk segera melaporkannya kepada Admin sistem/Pengembang agar format
							dokumen dapat diperbarui.
						</p>
						<div className='flex flex-wrap gap-2 pt-1'>
							<Button onClick={() => onSelectTab('spt')} size='sm' type='button'>
								Lihat Surat Tugas
							</Button>
							{hasSpd && (
								<Button onClick={() => onSelectTab('spd')} size='sm' type='button' variant='outline'>
									Lihat SPD Depan
								</Button>
							)}
						</div>
					</div>
				</div>
			</div>

			<div className='border-border bg-card/50 text-muted-foreground rounded-lg border p-4 text-xs shadow-xs'>
				<div className='flex flex-wrap items-center justify-between gap-4 px-2'>
					<div className='border-border/30 flex flex-col gap-1 border-b pb-4 md:border-r md:border-b-0 md:pr-4 md:pb-0'>
						<span className='text-foreground/80 font-medium'>Dibuat oleh:</span>
						<span className='text-foreground/90 font-semibold'>
							{data.createdByUser?.name || data.createdBy || '-'}
							{data.createdByUser?.username ? ` (${data.createdByUser.username})` : ''}
						</span>
						<span className='text-muted-foreground/80 text-[10px]'>
							{data.createdAt
								? new Date(data.createdAt).toLocaleString('id-ID', {
										dateStyle: 'long',
										timeStyle: 'short'
									})
								: '-'}
						</span>
					</div>
					<div className='flex flex-col gap-1'>
						<span className='text-foreground/80 font-medium'>
							{data.status === STATUS.REGISTERED ? 'Didaftarkan oleh:' : 'Diubah oleh:'}
						</span>
						<span className='text-foreground/90 font-semibold'>
							{data.updatedByUser?.name || data.updatedBy || '-'}
							{data.updatedByUser?.username ? ` (${data.updatedByUser.username})` : ''}
						</span>
						<span className='text-muted-foreground/80 text-[10px]'>
							{data.updatedAt
								? new Date(data.updatedAt).toLocaleString('id-ID', {
										dateStyle: 'long',
										timeStyle: 'short'
									})
								: '-'}
						</span>
					</div>
				</div>
			</div>
		</TabsContent>
	);
};
