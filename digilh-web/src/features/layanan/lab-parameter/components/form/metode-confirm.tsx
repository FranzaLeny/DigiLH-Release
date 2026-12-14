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
	activateLabMetodeParameter,
	deactivateLabMetodeParameter,
	deleteLabMetodeParameter
} from '../../service';
import type { LabMetodeParameterItem, LabParameterDetail } from '../../types';
import type { Action } from './confirm';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (namaMetode: string, namaParam: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.deleteMetode,
		dialogMessage: (namaMetode, namaParam) =>
			`Metode analisis ${namaMetode} pada parameter ${namaParam} akan dihapus secara permanen.`,
		successMessage: 'Metode analisis berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus metode analisis',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	activate: {
		title: TITLES.activateMetode,
		dialogMessage: (namaMetode, namaParam) =>
			`Metode analisis ${namaMetode} pada parameter ${namaParam} akan diaktifkan.`,
		successMessage: 'Metode analisis berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan metode analisis',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	deactivate: {
		title: TITLES.deactivateMetode,
		dialogMessage: (namaMetode, namaParam) =>
			`Metode analisis ${namaMetode} pada parameter ${namaParam} akan dinonaktifkan.`,
		successMessage: 'Metode analisis berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan metode analisis',
		buttonLabel: 'Nonaktifkan',
		variant: 'destructive'
	}
};

const SERVICES: Record<Action, (parameterId: string, metodeId: string) => Promise<unknown>> = {
	delete: deleteLabMetodeParameter,
	activate: activateLabMetodeParameter,
	deactivate: deactivateLabMetodeParameter
};

export const MetodeConfirmForm = ({
	parameter,
	data,
	action,
	onClose
}: {
	parameter: LabParameterDetail;
	data: LabMetodeParameterItem;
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

			await serviceFn(parameter.id, data.id)
				.then(async () => {
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: QUERY_KEYS.list() });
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
				<p>{config?.dialogMessage(data.namaMetode, parameter.namaParameter)}</p>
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
