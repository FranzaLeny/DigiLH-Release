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
	activateSumberDana,
	deleteSumberDana,
	draftSumberDana,
	lockSumberDana
} from '../../service';
import type { SumberDana } from '../../types';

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
		dialogMessage: (nama) => `Data sumber dana ${nama} akan dihapus secara permanen.`,
		successMessage: 'Data sumber dana berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus data sumber dana',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (nama) => `Data sumber dana ${nama} akan dikunci.`,
		successMessage: 'Data sumber dana berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci data sumber dana',
		buttonLabel: 'Kunci',
		variant: 'default'
	},
	activate: {
		title: TITLES.activate,
		dialogMessage: (nama) => `Data sumber dana ${nama} akan diaktifkan.`,
		successMessage: 'Data sumber dana berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan data sumber dana',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama) => `Data sumber dana ${nama} akan dikembalikan ke draf.`,
		successMessage: 'Data sumber dana berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan data sumber dana ke draf',
		buttonLabel: 'Drafkan',
		variant: 'default'
	}
};

const SERVICES: Record<Action, (id: string) => Promise<unknown>> = {
	delete: deleteSumberDana,
	lock: lockSumberDana,
	activate: activateSumberDana,
	draft: draftSumberDana
};

export const ConfirmForm = ({
	data,
	action,
	onClose
}: {
	data: SumberDana;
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
				<p>{config?.dialogMessage(data.namaDana)}</p>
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
