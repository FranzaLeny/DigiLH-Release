'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS, TITLES } from '../../constants';
import { activateSatuan, deleteSatuan, draftSatuan, lockSatuan } from '../../service';
import type { SatuanPerencanaan } from '../../types';

export type Action = 'delete' | 'lock' | 'activate' | 'draft';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (nama: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama) => `Data satuan ${nama} akan dihapus secara permanen.`,
		successMessage: 'Data satuan berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus data satuan',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (nama) => `Data satuan ${nama} akan dikunci.`,
		successMessage: 'Data satuan berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci data satuan',
		buttonLabel: 'Kunci',
		variant: 'default'
	},
	activate: {
		title: TITLES.activate,
		dialogMessage: (nama) => `Data satuan ${nama} akan diaktifkan.`,
		successMessage: 'Data satuan berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan data satuan',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama) => `Data satuan ${nama} akan dikembalikan ke draf.`,
		successMessage: 'Data satuan berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan data satuan ke draf',
		buttonLabel: 'Drafkan',
		variant: 'default'
	}
};

const SERVICES: Record<Action, (id: string) => Promise<unknown>> = {
	delete: deleteSatuan,
	lock: lockSatuan,
	activate: activateSatuan,
	draft: draftSatuan
};

export const ConfirmForm = ({
	data,
	action,
	onClose
}: {
	data: SatuanPerencanaan;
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
			const serviceFn = SERVICES[action];
			if (typeof serviceFn !== 'function') {
				toast.error('Gagal', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}

			await serviceFn(data.id)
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
				<p>{config?.dialogMessage(data.namaSatuan)}</p>
				<p className='text-destructive font-bold'>
					Apakah Anda Yakin? {action === 'delete' && 'Tindakan ini tidak dapat dibatalkan.'}
				</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='outline'>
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
