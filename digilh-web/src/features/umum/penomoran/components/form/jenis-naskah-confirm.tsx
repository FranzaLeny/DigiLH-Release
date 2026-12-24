'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import {
	JENIS_NASKAH_PATHNAME,
	JENIS_NASKAH_TITLES,
	type JenisNaskahAction,
	QUERY_KEYS
} from '../../constants';
import { activateJenisNaskah, deactivateJenisNaskah, deleteJenisNaskah } from '../../service';
import type { JenisNaskah } from '../../types';

export type JenisNaskahConfirmAction = Exclude<
	JenisNaskahAction,
	'view' | 'edit' | 'create' | 'list'
>;

type ActionConfigs = {
	[k in JenisNaskahConfirmAction]: {
		title: string;
		dialogMessage: (nama: string, status: string) => string;
		successMessage: string;
		errorMessage: string;
	};
};

export const jenisNaskahActionConfigs: ActionConfigs = {
	activate: {
		title: JENIS_NASKAH_TITLES.activate,
		dialogMessage: (nama, status) => `Jenis naskah ${nama} dengan status ${status} akan diaktifkan.`,
		successMessage: 'Jenis naskah berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan jenis naskah'
	},
	deactivate: {
		title: JENIS_NASKAH_TITLES.deactivate,
		dialogMessage: (nama, status) =>
			`Jenis naskah ${nama} dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Jenis naskah berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan jenis naskah'
	},
	delete: {
		title: JENIS_NASKAH_TITLES.delete,
		dialogMessage: (nama, status) =>
			`Jenis naskah ${nama} dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Jenis naskah berhasil dihapus',
		errorMessage:
			'Jenis naskah tidak dapat dihapus karena sedang digunakan oleh penomoran atau dokumen'
	}
};

const handleActionFnMap = {
	activate: activateJenisNaskah,
	deactivate: deactivateJenisNaskah,
	delete: deleteJenisNaskah
};

export type JenisNaskahConfirmFormProps = {
	data: JenisNaskah;
	action: JenisNaskahConfirmAction;
	onClose?: () => void;
};

export const JenisNaskahConfirmForm = ({ data, action, onClose }: JenisNaskahConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const config = jenisNaskahActionConfigs[action];

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(JENIS_NASKAH_PATHNAME);
	};

	const handleAction = () => {
		startTransition(async () => {
			const actionFn = handleActionFnMap[action];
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
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id });
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Gagal', {
						description: description || config?.errorMessage || 'Terjadi kesalahan'
					});
					handleClose();
				});
		});
	};

	const statusText = STATUS_LABEL[data.status] || 'Tidak diketahui';

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config.dialogMessage(data.nama, statusText)}</p>
				<p className='font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button
					className='pointer-events-auto'
					disabled={isPending}
					onClick={handleAction}
					type='button'
					variant={action === 'delete' ? 'destructive' : 'default'}
				>
					YA
				</Button>
			</div>
		</>
	);
};
