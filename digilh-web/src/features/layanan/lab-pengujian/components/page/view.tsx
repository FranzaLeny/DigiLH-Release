'use client';

import { ArrowLeftIcon, EyeIcon, PenSquareIcon, PrinterIcon } from 'lucide-react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { PATHNAME } from '../../constants';
import { usePengujianDetail } from '../../hooks';
import { getPengujianActions } from '../../service';
import { CetakLhpA4 } from '../common/cetak-lhp-a4';
import { ViewForm } from '../form/view';

export const PengujianViewPage = () => {
	const router = useRouter();
	const { user, isPending } = useSessionContext();
	const { labPengujianId } = useParams<{ labPengujianId: string }>();

	const [activeView, setActiveView] = useState<'detail' | 'cetak'>('detail');

	const { data, isLoading } = usePengujianDetail(labPengujianId, {
		enabled: Boolean(labPengujianId)
	});

	if (isPending || isLoading) return <PageLoading />;

	if (!data) return notFound();

	const actions = getPengujianActions({ status: data.status, userRole: user?.role });
	const hasAccess = actions.has('view');
	if (!hasAccess) return notFound();

	const canUpdate = actions.has('edit');

	const displayNomor =
		data.nomor ?? (data.nomorUrut ? `LHU #${data.nomorUrut}` : 'Draft (Belum Diregister)');

	return (
		<>
			<section className='flex flex-wrap items-center justify-between gap-4 border-b pb-4 print:hidden'>
				<p className='text-muted-foreground flex-1 text-xs'>
					Nomor LHU: <span className='font-mono font-medium'>{displayNomor}</span>
				</p>

				<div className='flex items-center gap-2'>
					<Button className='gap-1.5' onClick={() => router.push(PATHNAME)} size='sm' variant='outline'>
						<ArrowLeftIcon className='size-4' />
						Daftar LHU
					</Button>
					<Button
						className='gap-1.5'
						onClick={() => setActiveView(activeView === 'cetak' ? 'detail' : 'cetak')}
						size='sm'
						variant={activeView === 'cetak' ? 'default' : 'outline'}
					>
						{activeView === 'cetak' ? <EyeIcon className='size-4' /> : <PrinterIcon className='size-4' />}
						{activeView === 'cetak' ? 'Detail' : 'Laporan Uji'}
					</Button>
					{canUpdate && (
						<Button
							className='gap-1.5'
							onClick={() => router.push(`${PATHNAME}/${data.id}/edit`)}
							size='sm'
							variant='outline'
						>
							<PenSquareIcon className='size-4' />
							Ubah LHU
						</Button>
					)}
				</div>
			</section>

			{activeView === 'cetak' ? (
				<CetakLhpA4 canUpdate={canUpdate} data={data} />
			) : (
				<ViewForm data={data} onClose={() => router.push(PATHNAME)} />
			)}
		</>
	);
};
