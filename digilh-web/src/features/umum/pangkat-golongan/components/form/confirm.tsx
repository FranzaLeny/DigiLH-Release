'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, type PangkatGolonganAction, QUERY_KEYS, TITLES } from '../../constants';
import {
	activatePangkatGolongan,
	archivePangkatGolongan,
	deactivatePangkatGolongan,
	deleteOnePangkatGolongan,
	draftPangkatGolongan,
	lockPangkatGolongan
} from '../../service';
import type { PangkatGolongan } from '../../types';

export type Action = Exclude<PangkatGolonganAction, 'view' | 'edit' | 'create' | 'list'>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (pangkat: string, golongan: string, status: string) => string;
		successMessage: string;
		errorMessage: string;
	};
};

export const actionConfigs: ActionConfigs = {
	activate: {
		title: TITLES.activate,
		dialogMessage: (pangkat, golongan, status) =>
			`Pangkat ${pangkat} (${golongan}) dengan status ${status} akan diaktifkan.`,
		successMessage: 'Pangkat golongan berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan pangkat golongan'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (pangkat, golongan, status) =>
			`Pangkat ${pangkat} (${golongan}) dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Pangkat golongan berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus pangkat golongan'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (pangkat, golongan, status) =>
			`Pangkat ${pangkat} (${golongan}) dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Pangkat golongan berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan pangkat golongan'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (pangkat, golongan, status) =>
			`Pangkat ${pangkat} (${golongan}) dengan status ${status} akan dikunci.`,
		successMessage: 'Pangkat golongan berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci pangkat golongan'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (pangkat, golongan, status) =>
			`Pangkat ${pangkat} (${golongan}) dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'Pangkat golongan berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan pangkat golongan ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (pangkat, golongan, status) =>
			`Pangkat ${pangkat} (${golongan}) dengan status ${status} akan diarsipkan.`,
		successMessage: 'Pangkat golongan berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan pangkat golongan'
	}
};

const handleActionUser = {
	activate: (kode: string) => activatePangkatGolongan(kode),
	delete: (kode: string) => deleteOnePangkatGolongan(kode),
	deactivate: (kode: string) => deactivatePangkatGolongan(kode),
	lock: (kode: string) => lockPangkatGolongan(kode),
	draft: (kode: string) => draftPangkatGolongan(kode),
	archive: (kode: string) => archivePangkatGolongan(kode)
};

export type ConfirmFormProps = { data: PangkatGolongan; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();

	const refetchData = () => invalidateQueries(QUERY_KEYS.all, { removeQuery: data.kode });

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
			await actionFn(data.kode)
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
				<p>{config?.dialogMessage(data?.pangkat || '', data?.golongan || '', statusLabel)}</p>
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
