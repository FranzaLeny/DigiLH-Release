'use client';

import { notFound, useParams } from 'next/navigation';

import { Link } from '@/shared/components/ui/link';
import { Loading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { StatusBadge } from '@/shared/components/ui/status';
import { formatFullDate } from '@/shared/utils/date';
import { useGetPengaduanDetail } from '../../hooks';
import { FotoBukti } from '../common/foto-bukti';
import { EditForm } from '../form/edit';

export const EditPage = () => {
	const { pengaduanId } = useParams<{ pengaduanId: string }>();
	const { data, isFetching } = useGetPengaduanDetail(pengaduanId);

	if (isFetching) return <Loading className='absolute z-52' />;
	if (!data) return notFound();
	const firstBuktiKejadian = data.buktiKejadian ? data.buktiKejadian.split(',')[0] : null;
	return (
		<>
			<section className='w-full'>
				<div className='bg-card text-card-foreground rounded-xl border shadow'>
					<div className='bg-muted/20 flex flex-col space-y-1.5 border-b px-6 py-4'>
						<div className='flex items-center justify-between'>
							<h3 className='grow leading-none font-bold tracking-tight'>Ringkasan Laporan</h3>
							<StatusBadge status={data.status} />
						</div>
					</div>
					<div className='p-6 focus:outline-none'>
						<div className='flex flex-col items-start gap-6 md:flex-row'>
							{firstBuktiKejadian && (
								<div className='w-full shrink-0 md:w-1/3'>
									<FotoBukti src={firstBuktiKejadian} />
								</div>
							)}
							<div className='grow space-y-3 text-sm leading-relaxed'>
								<p>
									<strong>{data.namaPelapor}</strong> ({data.teleponPelapor || '-'}) melaporkan adanya
									kejadian di <strong>{data.lokasi}</strong>
									{data.tanggalKejadian ? ` pada ${formatFullDate(data.tanggalKejadian)}` : ''}
									{data.waktuKejadian ? ` pukul ${data.waktuKejadian} WITA` : ''}.
								</p>
								<p>
									<strong>Dampak yang ditimbulkan:</strong> {data.dampak || '-'}
								</p>
								<p>
									<strong>Harapan Tindakan:</strong> {data.harapanTindakan || '-'}
								</p>
								<div className='gap 4 flex justify-end pt-2'>
									<Button
										nativeButton={false}
										render={
											<Link href={`/layanan/pengaduan/${data.id}/view`} prefetch={false} scroll={false} />
										}
										size='sm'
										variant='ghost'
									>
										Lihat selengkapnya
									</Button>
									<Button
										nativeButton={false}
										render={<Link href={'/layanan/pengaduan'} prefetch={false} />}
										size='sm'
										variant='destructive'
									>
										Kembali
									</Button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
			<section className='mx-auto max-w-6xl'>
				<EditForm data={data} />
			</section>
		</>
	);
};
