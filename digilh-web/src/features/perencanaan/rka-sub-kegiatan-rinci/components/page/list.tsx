'use client';

import {
	ArrowLeftIcon,
	Columns3Icon,
	FolderCogIcon,
	PlusIcon,
	PrinterIcon,
	RefreshCwIcon,
	SearchIcon
} from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { useState } from 'react';

import { useGetRkaSubGiatDetail } from '@/features/perencanaan/rka-sub-kegiatan/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { Loading, PageLoading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Input } from '@/shared/components/ui/shadcn/input';
import { getRincianBasePath, SUB_GIAT_PATHNAME, TITLES } from '../../constants';
import { useGetRkaSubGiatRinciList } from '../../hooks';
import {
	filterRincianTreeRows,
	getRkaSubGiatRinciActions,
	getRkaSubGiatRinciLockState
} from '../../service';
import { LockStatusBanner } from '../common/lock-status-banner';
import { RincianTable } from '../common/rincian-table';
import { SubGiatSummary } from '../common/sub-giat-summary';
import { ManageKelompokKeteranganDialog } from '../form/manage-kelompok-keterangan-dialog';

export const RkaSubGiatRinciListPage = () => {
	const { rkaSubGiatId } = useParams<{ rkaSubGiatId: string }>();
	const { user, isPending } = useSessionContext();

	const [searchInput, setSearchInput] = useState('');
	const [manageDialogOpen, setManageDialogOpen] = useState(false);
	const [showRingkas, setShowRingkas] = useState(false);

	const {
		data: subGiat,
		isLoading: isLoadingSubGiat,
		refetch: refetchSubGiat
	} = useGetRkaSubGiatDetail(rkaSubGiatId);

	const {
		data: rinciData,
		isFetching: isFetchingRinci,
		refetch: refetchRinci
	} = useGetRkaSubGiatRinciList({ rkaSubGiatId }, { enabled: Boolean(rkaSubGiatId) });

	if (isPending || isLoadingSubGiat) return <PageLoading />;

	const actions = getRkaSubGiatRinciActions({ subGiat, userRole: user?.role });
	if (!actions.has('list')) return notFound();

	if (!subGiat) {
		return (
			<div className='space-y-4 p-6 text-center'>
				<p className='text-muted-foreground text-sm'>Data RKA Sub Kegiatan tidak ditemukan.</p>
				<Button nativeButton={false} render={<Link href={SUB_GIAT_PATHNAME} />} variant='outline'>
					<ArrowLeftIcon className='mr-2 size-4' />
					Kembali ke Daftar Sub Kegiatan
				</Button>
			</div>
		);
	}

	const rows = filterRincianTreeRows(rinciData?.items ?? [], searchInput);
	const totalRincian = rinciData?.totalHarga ?? 0;
	const totalRincianMurni = rinciData?.totalHargaMurni ?? 0;
	const isJadwalPerubahan = subGiat.rkaJadwal?.isPerubahan === 1;
	const isPerubahanView = isJadwalPerubahan && !showRingkas;
	const lockState = getRkaSubGiatRinciLockState(subGiat);
	const canCreate = actions.has('create');
	const basePath = getRincianBasePath(subGiat.id);
	const rkaSubGiatAktifId = subGiat.rkaSubGiatAktifId || subGiat.id;

	const handleRefresh = () => {
		void refetchSubGiat();
		void refetchRinci();
	};

	return (
		<>
			{isFetchingRinci && <Loading className='absolute z-20' />}

			<section className='flex flex-wrap items-center justify-between gap-3'>
				<h1 className='text-lg font-semibold'>{TITLES.list}</h1>
				<div className='flex flex-wrap items-center gap-2'>
					<Button
						nativeButton={false}
						render={<Link href={SUB_GIAT_PATHNAME} />}
						size='sm'
						variant='outline'
					>
						<ArrowLeftIcon className='mr-1.5 size-4' />
						Kembali
					</Button>
					<Button
						nativeButton={false}
						render={<Link href={`/perencanaan/rka/laporan?tab=bl-sub-giat&rkaSubGiatId=${subGiat.id}`} />}
						size='sm'
						variant='outline'
					>
						<PrinterIcon className='mr-1.5 size-4' />
						Cetak RKA
					</Button>
					<Button onClick={() => setManageDialogOpen(true)} size='sm' type='button' variant='outline'>
						<FolderCogIcon className='mr-1.5 size-4' />
						Kelola Kelompok & Keterangan
					</Button>
				</div>
			</section>

			<SubGiatSummary
				subGiat={subGiat}
				totalRincian={totalRincian}
				totalRincianMurni={totalRincianMurni}
			/>
			<section>
				<LockStatusBanner lockState={lockState} />
			</section>
			<section className='sticky top-13 flex flex-wrap items-center justify-between gap-2 py-2 backdrop-blur-2xl'>
				<div className='relative w-full max-w-sm'>
					<SearchIcon className='text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2' />
					<Input
						className='pl-9'
						onChange={(e) => setSearchInput(e.target.value)}
						placeholder='Cari rekening, komponen, spek, kelompok, keterangan...'
						value={searchInput}
					/>
				</div>
				<div className='flex items-center gap-2'>
					{isJadwalPerubahan && (
						<Button
							onClick={() => setShowRingkas((prev) => !prev)}
							size='sm'
							type='button'
							variant='outline'
						>
							<Columns3Icon className='mr-1.5 size-4' />
							{isPerubahanView ? 'Tampilan Ringkas (7 Kolom)' : 'Tampilan Perubahan (13 Kolom)'}
						</Button>
					)}
					<Button
						disabled={isFetchingRinci}
						onClick={handleRefresh}
						size='sm'
						type='button'
						variant='outline'
					>
						<RefreshCwIcon className='mr-1.5 size-4' />
						Refresh
					</Button>
					{canCreate && (
						<Button nativeButton={false} render={<Link href={`${basePath}/create`} />} size='sm'>
							<PlusIcon className='mr-1.5 size-4' />
							Tambah Rincian
						</Button>
					)}
				</div>
			</section>

			<RincianTable
				isPerubahanView={isPerubahanView}
				rows={rows}
				subGiat={subGiat}
				userRole={user?.role}
			/>

			<ManageKelompokKeteranganDialog
				canModify={canCreate || actions.has('edit')}
				onOpenChange={setManageDialogOpen}
				open={manageDialogOpen}
				rkaSubGiatAktifId={rkaSubGiatAktifId}
				rkaSubGiatId={subGiat.id}
			/>
		</>
	);
};
