'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { revalidateKinerja } from '../../actions';
import { type KinerjaAction, PATHNAME, QUERY_KEYS, TITLES } from '../../constants';
import {
	activateKinerja,
	archiveKinerja,
	deactivateKinerja,
	deleteOneKinerja,
	draftKinerja
} from '../../service';
import type { Kinerja } from '../../types';

export type Action = Exclude<KinerjaAction, 'view' | 'edit' | 'create' | 'list'>;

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
		dialogMessage: (nama, status) =>
			`Indikator kinerja "${nama}" dengan status ${status} akan diaktifkan.`,
		successMessage: 'Indikator kinerja berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan indikator kinerja'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`Indikator kinerja "${nama}" dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Indikator kinerja berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus indikator kinerja'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama, status) =>
			`Indikator kinerja "${nama}" dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Indikator kinerja berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan indikator kinerja'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`Indikator kinerja "${nama}" dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'Indikator kinerja berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan indikator kinerja ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) =>
			`Indikator kinerja "${nama}" dengan status ${status} akan diarsipkan.`,
		successMessage: 'Indikator kinerja berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan indikator kinerja'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionUser = {
	activate: (id: string) => activateKinerja(id),
	delete: (id: string) => deleteOneKinerja(id),
	deactivate: (id: string) => deactivateKinerja(id),
	draft: (id: string) => draftKinerja(id),
	archive: (id: string) => archiveKinerja(id)
};

export type ConfirmFormProps = { data: Kinerja; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const refetchData = () => invalidateQueries(queryKey, { removeQuery: data.id });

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
					await refetchData();
					await revalidateKinerja().catch(() => {});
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

	const statusLabel = data?.status
		? STATUS_LABEL[data.status as keyof typeof STATUS_LABEL]
		: 'Tidak Diketahui';

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data?.judul || data?.kode || '', statusLabel)}</p>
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
