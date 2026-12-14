'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS, TITLES } from '../../constants';
import { deleteAkunPerencanaan } from '../../service';
import type { AkunPerencanaan } from '../../types';

export type Action = 'delete';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (namaAkun: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
	};
};

const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (namaAkun) => `Akun ${namaAkun} akan dihapus secara permanen.`,
		successMessage: 'Data akun berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus data akun',
		buttonLabel: 'Hapus'
	}
};

export const ConfirmForm = ({
	data,
	action,
	onClose
}: {
	data: AkunPerencanaan;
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
			if (!config) return handleClose();
			await deleteAkunPerencanaan(data.id)
				.then(async () => {
					toast.success('Berhasil', { description: config.successMessage });
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Gagal', { description: description || config.errorMessage });
				});
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data.namaAkun)}</p>
				<p className='text-destructive font-bold'>
					Apakah Anda Yakin? Tindakan ini tidak dapat dibatalkan.
				</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button disabled={isPending || !config} onClick={handleAction} variant='destructive'>
					YA, {config?.buttonLabel.toUpperCase()}
				</Button>
			</div>
		</>
	);
};
