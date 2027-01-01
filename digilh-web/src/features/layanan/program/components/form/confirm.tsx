'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { revalidateProgram } from '../../actions';
import { PATHNAME, type ProgramAction, QUERY_KEYS, TITLES } from '../../constants';
import {
	activateProgram,
	archiveProgram,
	deactivateProgram,
	deleteOneProgram,
	draftProgram
} from '../../service';
import type { Program } from '../../types';

export type Action = Exclude<ProgramAction, 'view' | 'edit' | 'create' | 'list'>;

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
			`Program unggulan "${nama}" dengan status ${status} akan diaktifkan.`,
		successMessage: 'Program unggulan berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan program unggulan'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`Program unggulan "${nama}" dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Program unggulan berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus program unggulan'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama, status) =>
			`Program unggulan "${nama}" dengan status ${status} akan dinonaktifkan.`,
		successMessage: 'Program unggulan berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan program unggulan'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`Program unggulan "${nama}" dengan status ${status} akan dikembalikan ke draf.`,
		successMessage: 'Program unggulan berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan program unggulan ke draf'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) =>
			`Program unggulan "${nama}" dengan status ${status} akan diarsipkan.`,
		successMessage: 'Program unggulan berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan program unggulan'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionUser = {
	activate: (id: string) => activateProgram(id),
	delete: (id: string) => deleteOneProgram(id),
	deactivate: (id: string) => deactivateProgram(id),
	draft: (id: string) => draftProgram(id),
	archive: (id: string) => archiveProgram(id)
};

export type ConfirmFormProps = { data: Program; action: Action; onClose?: () => void };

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
					await revalidateProgram().catch(() => {});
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
			? STATUS_LABEL[data.status as keyof typeof STATUS_LABEL] || 'Tidak Diketahui'
			: 'Tidak Diketahui';

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data?.judul || '', statusLabel)}</p>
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
