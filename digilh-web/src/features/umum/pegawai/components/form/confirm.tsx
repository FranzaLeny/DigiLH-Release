'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, type PegawaiAction, QUERY_KEYS, TITLES } from '../../constants';
import {
	activatePegawai,
	archivePegawai,
	deactivatePegawai,
	deleteOnePegawai,
	draftPegawai,
	lockPegawai
} from '../../service';
import type { Pegawai } from '../../types';

export type Action = Exclude<PegawaiAction, 'view' | 'edit' | 'create' | 'list'>;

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
		dialogMessage: (nama, status) => `Pegawai ${nama} dengan status ${status} akan diaktifkan.`,
		successMessage: 'Pegawai berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan pegawai'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`Pegawai ${nama} dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Pegawai berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus pegawai'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama, status) => `Pegawai ${nama} dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Pegawai berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan pegawai'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (nama, status) => `Pegawai ${nama} dengan status ${status} akan dikunci.`,
		successMessage: 'Pegawai berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci pegawai'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`Pegawai ${nama} dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'Pegawai berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan pegawai ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) => `Pegawai ${nama} dengan status ${status} akan diarsipkan.`,
		successMessage: 'Pegawai berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan pegawai'
	}
};

const handleActionUser = {
	activate: (id: string) => activatePegawai(id),
	delete: (id: string) => deleteOnePegawai(id),
	deactivate: (id: string) => deactivatePegawai(id),
	lock: (id: string) => lockPegawai(id),
	draft: (id: string) => draftPegawai(id),
	archive: (id: string) => archivePegawai(id)
};

export type ConfirmFormProps = { data: Pegawai; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();

	const refetchData = () => invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id });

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
				<Button disabled={isPending} onClick={handleClose} variant='outline'>
					Kembali
				</Button>
				<Button disabled={isPending || !config} onClick={handleAction}>
					YA
				</Button>
			</div>
		</>
	);
};
