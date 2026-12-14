'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { revalidateDokumenPublik } from '../../actions';
import { type DokumenPublikAction, QUERY_KEYS, TITLES } from '../../constants';
import {
	archiveDokumenPublik,
	deleteDokumenPublik,
	draftDokumenPublik,
	publishDokumenPublik
} from '../../service';
import type { DokumenPublikDetail } from '../../types';

export type Action = Exclude<DokumenPublikAction, 'view' | 'edit' | 'create' | 'list'>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (nama: string, status: string) => string;
		successMessage: string;
		errorMessage: string;
	};
};

export const actionConfigs: ActionConfigs = {
	publish: {
		title: TITLES.publish,
		dialogMessage: (nama, status) =>
			`Dokumen Publik "${nama}" dengan status ${status} akan dipublikasikan agar dapat diakses oleh publik.`,
		successMessage: 'Dokumen publik berhasil dipublikasikan',
		errorMessage: 'Terjadi kesalahan saat mempublikasikan dokumen publik'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (nama, status) =>
			`Dokumen Publik "${nama}" dengan status ${status} akan diarsipkan.`,
		successMessage: 'Dokumen publik berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan dokumen publik'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (nama, status) =>
			`Dokumen Publik "${nama}" dengan status ${status} akan dikembalikan ke status draf.`,
		successMessage: 'Dokumen publik berhasil dikembalikan ke status draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan dokumen publik ke status draf'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (nama, status) =>
			`Dokumen Publik "${nama}" dengan status ${status} akan dihapus secara permanen.`,
		successMessage: 'Dokumen publik berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus dokumen publik'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionUser = {
	publish: (id: string) => publishDokumenPublik(id),
	archive: (id: string) => archiveDokumenPublik(id),
	draft: (id: string) => draftDokumenPublik(id),
	delete: (id: string) => deleteDokumenPublik(id)
};

type ConfirmFormProps = { data: DokumenPublikDetail; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => (onClose ? onClose() : back());
	const refetchData = () => invalidateQueries(queryKey, { removeQuery: data.id });

	const config = actionConfigs[action];
	const statusLabel = STATUS_LABEL[data.status as keyof typeof STATUS_LABEL] || '';

	const onConfirm = () => {
		const actionFn = handleActionUser[action];
		if (!actionFn || !config) {
			toast.error('Gagal', { description: 'Aksi tidak valid' });
			return;
		}
		startTransition(async () => {
			await actionFn(data.id)
				.then(async () => {
					await refetchData();
					await revalidateDokumenPublik().catch(() => undefined);
					toast.success(config.successMessage);
					handleClose();
				})
				.catch((error) => {
					const { description } = getResponseError(error);
					toast.error('Gagal', { description: description || config.errorMessage });
				});
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending} />
			<div className='text-muted-foreground p-4 text-sm leading-relaxed'>
				{config.dialogMessage(data.judul, statusLabel)}
			</div>
			<div className='form-actions'>
				<Button
					disabled={isPending}
					onClick={onConfirm}
					type='button'
					variant={action === 'delete' ? 'destructive' : 'default'}
				>
					Konfirmasi
				</Button>
				<Button disabled={isPending} onClick={onClose} type='button' variant='outline'>
					Batal
				</Button>
			</div>
		</>
	);
};
