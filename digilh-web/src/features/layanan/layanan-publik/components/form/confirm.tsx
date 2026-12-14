'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { revalidateLayananPublik } from '../../actions';
import { QUERY_KEYS, TITLES } from '../../constants';
import {
	activateLayananPublik,
	archiveLayananPublik,
	deactivateLayananPublik,
	deleteLayananPublik,
	draftLayananPublik
} from '../../service';
import type { LayananPublikRow } from '../../types';

export type Action = 'delete' | 'activate' | 'deactivate' | 'draft' | 'archive';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (nama: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama) => `Data layanan ${nama} akan dihapus secara permanen.`,
		successMessage: 'Data layanan publik berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus data layanan publik',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	activate: {
		title: TITLES.activate,
		dialogMessage: (nama) => `Layanan ${nama} akan diaktifkan dan tampil di publik.`,
		successMessage: 'Layanan publik berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan layanan publik',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (nama) => `Layanan ${nama} akan dinonaktifkan.`,
		successMessage: 'Layanan publik berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan layanan publik',
		buttonLabel: 'Nonaktifkan',
		variant: 'default'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama) => `Layanan ${nama} akan dikembalikan ke status draf.`,
		successMessage: 'Layanan publik berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan layanan ke draf',
		buttonLabel: 'Drafkan',
		variant: 'default'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama) => `Layanan ${nama} akan diarsipkan.`,
		successMessage: 'Layanan publik berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan layanan publik',
		buttonLabel: 'Arsipkan',
		variant: 'default'
	}
};

const SERVICES: Record<Action, (id: string) => Promise<unknown>> = {
	delete: deleteLayananPublik,
	activate: activateLayananPublik,
	deactivate: deactivateLayananPublik,
	draft: draftLayananPublik,
	archive: archiveLayananPublik
};

export const ConfirmForm = ({
	data,
	action = 'delete',
	onClose
}: {
	data: LayananPublikRow;
	action: Action;
	onClose?: () => void;
}) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => (onClose ? onClose() : back());
	const config = actionConfigs[action];

	const handleAction = () => {
		startTransition(async () => {
			const serviceFn = SERVICES[action];
			if (typeof serviceFn !== 'function' || !config) {
				toast.error('Gagal', { description: config?.errorMessage || 'Aksi tidak valid' });
				return handleClose();
			}

			await serviceFn(data.id)
				.then(async () => {
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
					await revalidateLayananPublik().catch(() => {});
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Gagal', {
						description:
							description || config?.errorMessage || 'Terjadi kesalahan saat memproses data layanan'
					});
				});
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data.nama)}</p>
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
