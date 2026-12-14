'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { type KopSuratAction, PATHNAME, QUERY_KEYS, TITLES } from '../../constants';
import {
	activateKopSurat,
	archiveKopSurat,
	deactivateKopSurat,
	deleteOneKopSurat,
	draftKopSurat,
	setDefaultKopSurat
} from '../../service';
import type { KopSurat } from '../../types';

export type Action = Exclude<KopSuratAction, 'view' | 'edit' | 'create' | 'list' | 'copy'>;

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
		dialogMessage: (nama, status) => `Kop Surat ${nama} dengan status ${status} akan diaktifkan.`,
		successMessage: 'Kop Surat berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan kop surat'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`Kop Surat ${nama} dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Kop Surat berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus kop surat'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama, status) => `Kop Surat ${nama} dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Kop Surat berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan kop surat'
	},
	setDefault: {
		title: TITLES.setDefault,
		dialogMessage: (nama, status) =>
			`Kop Surat ${nama} dengan status ${status} akan dijadikan kop surat default.`,
		successMessage: 'Kop Surat berhasil dijadikan default',
		errorMessage: 'Terjadi kesalahan saat menjadikan kop surat default'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`Kop Surat ${nama} dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'Kop Surat berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan kop surat ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) => `Kop Surat ${nama} dengan status ${status} akan diarsipkan.`,
		successMessage: 'Kop Surat berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan kop surat'
	}
};

const handleActionUser = {
	activate: (id: string) => activateKopSurat(id),
	delete: (id: string) => deleteOneKopSurat(id),
	deactivate: (id: string) => deactivateKopSurat(id),
	setDefault: (id: string, skpdId: string | null) => setDefaultKopSurat(id, skpdId),
	draft: (id: string) => draftKopSurat(id),
	archive: (id: string) => archiveKopSurat(id)
};

export type ConfirmFormProps = { data: KopSurat; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();

	const refetchData = () =>
		invalidateQueries(QUERY_KEYS.all, {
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
			await actionFn(data.id, data.skpdId)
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
		typeof data?.status === 'number' ? STATUS_LABEL[data?.status] : 'Tidak Diketahui';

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
