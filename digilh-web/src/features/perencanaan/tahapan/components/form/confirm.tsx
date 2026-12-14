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
	activateTahapan,
	archiveTahapan,
	deactivateTahapan,
	deleteTahapan,
	draftTahapan,
	lockTahapan
} from '../../service';
import type { Tahapan } from '../../types';

export type Action = 'delete' | 'lock' | 'activate' | 'deactivate' | 'draft' | 'archive';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (namaTahap: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (namaTahap) => `Tahapan ${namaTahap} akan dihapus secara permanen.`,
		successMessage: 'Data tahapan berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus data tahapan',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (namaTahap) => `Tahapan ${namaTahap} akan dikunci.`,
		successMessage: 'Data tahapan berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci data tahapan',
		buttonLabel: 'Kunci',
		variant: 'default'
	},
	activate: {
		title: TITLES.activate,
		dialogMessage: (namaTahap) => `Tahapan ${namaTahap} akan diaktifkan.`,
		successMessage: 'Data tahapan berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan data tahapan',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (namaTahap) => `Tahapan ${namaTahap} akan dinonaktifkan.`,
		successMessage: 'Data tahapan berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan data tahapan',
		buttonLabel: 'Nonaktifkan',
		variant: 'destructive'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (namaTahap) => `Tahapan ${namaTahap} akan dikembalikan ke draf.`,
		successMessage: 'Data tahapan berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan data tahapan ke draf',
		buttonLabel: 'Drafkan',
		variant: 'default'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (namaTahap) => `Tahapan ${namaTahap} akan diarsipkan.`,
		successMessage: 'Data tahapan berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan data tahapan',
		buttonLabel: 'Arsipkan',
		variant: 'default'
	}
};

const SERVICES: Record<Action, (id: string) => Promise<unknown>> = {
	delete: deleteTahapan,
	activate: activateTahapan,
	deactivate: deactivateTahapan,
	lock: lockTahapan,
	draft: draftTahapan,
	archive: archiveTahapan
};

export const ConfirmForm = ({
	data,
	action,
	onClose
}: {
	data: Tahapan;
	action: Action;
	onClose?: () => void;
}) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => {
		if (onClose) return onClose();
		router.back();
	};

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

			await serviceFn(data.id)
				.then(async () => {
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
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
				<p>{config?.dialogMessage(data.namaTahap)}</p>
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
