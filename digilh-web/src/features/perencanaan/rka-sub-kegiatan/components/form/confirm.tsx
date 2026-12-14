'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS, TITLES } from '../../constants';
import {
	deleteRkaSubGiat,
	lockRincianSubGiat,
	lockSubGiat,
	unlockRincianSubGiat,
	unlockSubGiat
} from '../../service';
import type { RkaSubGiatListItem } from '../../types';

export type Action = 'delete' | 'lockBl' | 'unlockBl' | 'lockBlRinci' | 'unlockBlRinci';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (kodeSubGiat: string, namaSubGiat: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (kodeSubGiat, namaSubGiat) =>
			`RKA Sub Kegiatan ${kodeSubGiat} ${namaSubGiat} akan dihapus secara permanen.`,
		successMessage: 'RKA Sub Kegiatan berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus RKA Sub Kegiatan',
		buttonLabel: TITLES.delete,
		variant: 'destructive'
	},
	lockBl: {
		title: TITLES.lockBl,
		dialogMessage: (kodeSubGiat, namaSubGiat) =>
			`RKA Sub Kegiatan ${kodeSubGiat} ${namaSubGiat} akan dikunci.`,
		successMessage: 'RKA Sub Kegiatan berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci RKA Sub Kegiatan',
		buttonLabel: TITLES.lockBl,
		variant: 'destructive'
	},
	unlockBl: {
		title: TITLES.unlockBl,
		dialogMessage: (kodeSubGiat, namaSubGiat) =>
			`RKA Sub Kegiatan ${kodeSubGiat} ${namaSubGiat} akan dibuka kuncinya.`,
		successMessage: 'Kunci RKA Sub Kegiatan berhasil dibuka',
		errorMessage: 'Terjadi kesalahan saat membuka kunci RKA Sub Kegiatan',
		buttonLabel: TITLES.unlockBl,
		variant: 'default'
	},
	lockBlRinci: {
		title: TITLES.lockBlRinci,
		dialogMessage: (kodeSubGiat, namaSubGiat) =>
			`Rincian RKA Sub Kegiatan ${kodeSubGiat} ${namaSubGiat} akan dikunci.`,
		successMessage: 'Rincian RKA Sub Kegiatan berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci rincian RKA Sub Kegiatan',
		buttonLabel: TITLES.lockBlRinci,
		variant: 'destructive'
	},
	unlockBlRinci: {
		title: TITLES.unlockBlRinci,
		dialogMessage: (kodeSubGiat, namaSubGiat) =>
			`Rincian RKA Sub Kegiatan ${kodeSubGiat} ${namaSubGiat} akan dibuka kuncinya.`,
		successMessage: 'Kunci rincian RKA Sub Kegiatan berhasil dibuka',
		errorMessage: 'Terjadi kesalahan saat membuka kunci rincian RKA Sub Kegiatan',
		buttonLabel: TITLES.unlockBlRinci,
		variant: 'default'
	}
};

export const ConfirmForm = ({
	data,
	action,
	onClose
}: {
	data: RkaSubGiatListItem;
	action: Action;
	onClose?: () => void;
}) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => {
		if (onClose) return onClose();
		router.back();
	};

	const config = actionConfigs[action];

	const handleAction = () => {
		startTransition(async () => {
			const apiCall =
				action === 'delete'
					? deleteRkaSubGiat(data.id)
					: action === 'lockBl'
						? lockSubGiat(data.id)
						: action === 'unlockBl'
							? unlockSubGiat(data.id)
							: action === 'lockBlRinci'
								? lockRincianSubGiat(data.id)
								: unlockRincianSubGiat(data.id);

			await apiCall
				.then(async () => {
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Gagal', {
						description: description || config?.errorMessage || 'Terjadi kesalahan saat memproses data'
					});
				});
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data.kodeSubGiat || '', data.namaSubGiat || '')}</p>
				<p className='text-destructive font-bold'>
					Apakah Anda Yakin? {action === 'delete' && 'Tindakan ini tidak dapat dibatalkan.'}
				</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={onClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button
					disabled={isPending || !config}
					onClick={handleAction}
					variant={config?.variant || 'default'}
				>
					YA, {config?.buttonLabel.toUpperCase()}
				</Button>
			</div>
		</>
	);
};
