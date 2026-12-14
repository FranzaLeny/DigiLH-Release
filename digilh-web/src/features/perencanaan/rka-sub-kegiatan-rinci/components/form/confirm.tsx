'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as RKA_SUB_GIAT_QUERY_KEYS } from '@/features/perencanaan/rka-sub-kegiatan/constants';
import type { RkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { formatCurrency } from '@/shared/utils/number';
import { QUERY_KEYS } from '../../constants';
import {
	deleteRkaSubGiatRinci,
	getRkaSubGiatRinciLockState,
	hasRincianMurniData
} from '../../service';
import type { RkaSubGiatRinciDetail } from '../../types';

type RkaSubGiatRinciConfirmFormProps = {
	subGiat: RkaSubGiat;
	data: RkaSubGiatRinciDetail;
	onClose?: () => void;
};

export const RkaSubGiatRinciConfirmForm = ({
	subGiat,
	data,
	onClose
}: RkaSubGiatRinciConfirmFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => (onClose ? onClose() : back());

	const lockState = getRkaSubGiatRinciLockState(subGiat);
	const isPerubahanMurniItem = subGiat.rkaJadwal?.isPerubahan === 1 && hasRincianMurniData(data);
	const isBlocked = lockState.isLocked || isPerubahanMurniItem;

	const handleConfirm = () => {
		if (isBlocked) return;
		startTransition(async () => {
			try {
				await deleteRkaSubGiatRinci(data.id);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id });
				await invalidateQueries(RKA_SUB_GIAT_QUERY_KEYS.all);
				toast.success('Berhasil', { description: 'Rincian belanja berhasil dihapus.' });
				handleClose();
			} catch (e) {
				const err = getResponseError(e);
				toast.error('Gagal menghapus rincian belanja', { description: err.description });
			}
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>Menghapus...</LoadingOverlay>
			<div className='confirm-content'>
				<p className='text-sm'>Apakah Anda yakin ingin menghapus rincian belanja berikut?</p>

				<div className='bg-muted/40 space-y-1.5 rounded-md border p-3 text-sm'>
					<div className='font-semibold'>
						{data.namaStandarHarga || data.akun?.namaAkun || data.jenisBl}
					</div>
					<div className='text-muted-foreground text-xs'>
						Rekening: {data.kodeAkun} {data.akun?.namaAkun || ''}
					</div>
					<div className='text-muted-foreground text-xs'>Koefisien: {data.koefisien || '-'}</div>
					<div className='text-xs font-medium'>Total Belanja: {formatCurrency(data.totalHarga)}</div>
				</div>

				{isPerubahanMurniItem && (
					<Alert variant='destructive'>
						<AlertDescription className='text-xs'>
							Rincian dari anggaran murni tidak dapat dihapus pada jadwal perubahan. Ubah volume menjadi 0
							melalui menu Ubah untuk menolkan.
						</AlertDescription>
					</Alert>
				)}

				{!isPerubahanMurniItem && lockState.isLocked && lockState.reasonMessage && (
					<Alert variant='destructive'>
						<AlertDescription className='text-xs'>{lockState.reasonMessage}</AlertDescription>
					</Alert>
				)}
			</div>

			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button
					disabled={isPending || isBlocked}
					onClick={handleConfirm}
					type='button'
					variant='destructive'
				>
					Hapus Rincian
				</Button>
			</div>
		</>
	);
};
