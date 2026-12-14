'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, type PengaduanAction, QUERY_KEYS, TITLES } from '../../constants';
import {
	archivePengaduan,
	deletePengaduan,
	publishPengaduan,
	restorePengaduan
} from '../../service';
import type { Pengaduan } from '../../types';

export type Action = Exclude<PengaduanAction, 'view' | 'edit' | 'create' | 'print'>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (namaPelapor: string, status: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
	};
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (namaPelapor, status) =>
			`Pengaduan dari ${namaPelapor} dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Pengaduan berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus pengaduan',
		buttonLabel: 'Hapus'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (namaPelapor, status) =>
			`Pengaduan dari ${namaPelapor} dengan status ${status} akan diarsipkan.`,
		successMessage: 'Pengaduan berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan pengaduan',
		buttonLabel: 'Arsipkan'
	},
	publish: {
		title: TITLES.publish,
		dialogMessage: (namaPelapor, status) =>
			`Pengaduan dari ${namaPelapor} dengan status ${status} akan dipublikasikan.`,
		successMessage: 'Pengaduan berhasil dipublikasikan',
		errorMessage: 'Terjadi kesalahan saat mempublikasikan pengaduan',
		buttonLabel: 'Publikasikan'
	},
	restore: {
		title: TITLES.restore,
		dialogMessage: (namaPelapor, status) =>
			`Pengaduan dari ${namaPelapor} dengan status ${status} akan dikembalikan.`,
		successMessage: 'Pengaduan berhasil dikembalikan',
		errorMessage: 'Terjadi kesalahan saat mengembalikan pengaduan',
		buttonLabel: 'Kembalikan'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionUser = {
	delete: deletePengaduan,
	archive: archivePengaduan,
	publish: publishPengaduan,
	restore: restorePengaduan
};

export type ConfirmFormProps = { data: Pengaduan; action: Action; onClose?: () => void };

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
			await actionFn(data.id, data)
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

	const statusLabel = STATUS_LABEL[data?.status] || 'Tidak Diketahui';

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='flex grow flex-col gap-3 overflow-y-auto px-6 py-2'>
				<p>{config?.dialogMessage(data?.namaPelapor || '', statusLabel)}</p>
				<p className='font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='flex items-center justify-end gap-2 px-6 pt-4 pb-6'>
				<Button disabled={isPending} onClick={handleClose} variant='destructive'>
					Batal
				</Button>
				<Button disabled={isPending || !config} onClick={handleAction}>
					Ya, {config?.buttonLabel}
				</Button>
			</div>
		</>
	);
};
