'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, QUERY_KEYS, type SkpdAction, TITLES } from '../../constants';
import {
	activateSkpd,
	archiveSkpd,
	deactivateSkpd,
	deleteOneSkpd,
	draftSkpd,
	setDefaultSkpd
} from '../../service';
import type { Skpd } from '../../types';

export type Action = Exclude<SkpdAction, 'view' | 'edit' | 'create' | 'list'>;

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
		dialogMessage: (nama, status) => `SKPD ${nama} dengan status ${status} akan diaktifkan.`,
		successMessage: 'SKPD berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan SKPD'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`SKPD ${nama} dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'SKPD berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus SKPD'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama, status) => `SKPD ${nama} dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'SKPD berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan SKPD'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`SKPD ${nama} dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'SKPD berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan SKPD ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) => `SKPD ${nama} dengan status ${status} akan diarsipkan.`,
		successMessage: 'SKPD berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan SKPD'
	},
	setDefault: {
		title: TITLES.setDefault,
		dialogMessage: (nama, status) =>
			`SKPD ${nama} dengan status ${status} akan dijadikan SKPD default.`,
		successMessage: 'SKPD berhasil dijadikan default',
		errorMessage: 'Terjadi kesalahan saat menjadikan SKPD default'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionUser = {
	activate: (id: string) => activateSkpd(id),
	delete: (id: string) => deleteOneSkpd(id),
	deactivate: (id: string) => deactivateSkpd(id),
	draft: (id: string) => draftSkpd(id),
	archive: (id: string) => archiveSkpd(id),
	setDefault: (id: string) => setDefaultSkpd(id)
};

export type ConfirmFormProps = { data: Skpd; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();

	const refetcData = () =>
		invalidateQueries(queryKey, {
			removeQuery: action === 'setDefault' || data.isDefault ? [data.id, 'default', data.id] : data.id
		});

	const config = actionConfigs[action];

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
				<p>{config?.dialogMessage(data?.nama || '', statusLabel)}</p>
				<p className='font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} variant='destructive'>
					Kembali
				</Button>
				<Button disabled={isPending || !config} onClick={handleAction}>
					YA
				</Button>
			</div>
		</>
	);
};
