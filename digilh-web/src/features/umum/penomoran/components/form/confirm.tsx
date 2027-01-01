'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as SKPD_QUERY_KEYS } from '@/features/umum/skpd/constants';
import { Button } from '@/shared/components/ui/button';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, type PenomoranAction, QUERY_KEYS, TITLES } from '../../constants';
import {
	activatePenomoran,
	archivePenomoran,
	deactivatePenomoran,
	deleteOnePenomoran,
	draftPenomoran,
	lockPenomoran
} from '../../service';
import type { Penomoran } from '../../types';

export type Action = Exclude<PenomoranAction, 'view' | 'edit' | 'create' | 'list'>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (nama: string, status: string) => string;
		successMessage: string;
		errorMessage: string;
	};
};

export const actionConfigs: ActionConfigs = {
	activate: {
		title: TITLES.activate,
		dialogMessage: (nama, status) => `Penomoran ${nama} dengan status ${status} akan diaktifkan.`,
		successMessage: 'Penomoran berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan penomoran'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`Penomoran ${nama} dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Penomoran berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus penomoran'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama, status) => `Penomoran ${nama} dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Penomoran berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan penomoran'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (nama, status) => `Penomoran ${nama} dengan status ${status} akan dikunci.`,
		successMessage: 'Penomoran berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci penomoran'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`Penomoran ${nama} dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'Penomoran berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan penomoran ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) => `Penomoran ${nama} dengan status ${status} akan diarsipkan.`,
		successMessage: 'Penomoran berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan penomoran'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionUser = {
	deactivate: deactivatePenomoran,
	activate: activatePenomoran,
	delete: deleteOnePenomoran,
	lock: lockPenomoran,
	draft: draftPenomoran,
	archive: archivePenomoran
};

export type ConfirmFormProps = { data: Penomoran; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();

	const config = actionConfigs[action];

	const refetcData = () =>
		Promise.all([
			invalidateQueries(queryKey, { removeQuery: data.id }),
			invalidateQueries(SKPD_QUERY_KEYS.prerequisitesAll)
		]);

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const handleAction = () => {
		startTransition(async () => {
			const actionFn = handleActionUser[action];
			if (typeof actionFn !== 'function') {
				toast.error('Opps!!', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}
			await actionFn(data.id)
				.then(async () => {
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await refetcData();
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Opps!!', {
						description: description || config?.errorMessage || 'Terjadi kesalahan saat memproses data'
					});
				});
		});
	};

	const statusLabel =
		data?.status !== undefined && data?.status !== null
			? STATUS_LABEL[data.status]
			: 'Tidak Diketahui';

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data?.nama || 'Penomoran', statusLabel)}</p>
				<p className='font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} variant='outline'>
					Batal
				</Button>
				<Button className='pointer-events-auto' disabled={isPending || !config} onClick={handleAction}>
					YA
				</Button>
			</div>
		</>
	);
};
