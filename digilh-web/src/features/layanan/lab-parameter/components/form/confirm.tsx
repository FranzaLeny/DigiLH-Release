'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS, TITLES } from '../../constants';
import { activateLabParameter, deactivateLabParameter, deleteLabParameter } from '../../service';
import type { LabParameterDetail } from '../../types';

export type Action = 'delete' | 'activate' | 'deactivate';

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
		dialogMessage: (nama) => `Data parameter pengujian ${nama} akan dihapus secara permanen.`,
		successMessage: 'Data parameter pengujian berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus data parameter pengujian',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	activate: {
		title: TITLES.activate,
		dialogMessage: (nama) => `Data parameter pengujian ${nama} akan diaktifkan.`,
		successMessage: 'Data parameter pengujian berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan data parameter pengujian',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama) => `Data parameter pengujian ${nama} akan dinonaktifkan.`,
		successMessage: 'Data parameter pengujian berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan data parameter pengujian',
		buttonLabel: 'Nonaktifkan',
		variant: 'destructive'
	}
};

const SERVICES: Record<Action, (id: string) => Promise<unknown>> = {
	delete: deleteLabParameter,
	activate: activateLabParameter,
	deactivate: deactivateLabParameter
};

export const ConfirmForm = ({
	data,
	action,
	onClose
}: {
	data: LabParameterDetail;
	action: Action;
	onClose?: () => void;
}) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => (onClose ? onClose() : back());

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
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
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
				<p>{config?.dialogMessage(data.namaParameter)}</p>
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
