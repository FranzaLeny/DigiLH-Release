'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { sleep } from '@/shared/utils/promises';
import { isStorageKey } from '@/shared/utils/storage';
import { deleteBeritaImage, refetchBeritaCache } from '../../actions';
import { type BeritaAction, PATHNAME, QUERY_KEYS, TITLES } from '../../constants';
import {
	archiveBerita,
	deleteBerita,
	draftBerita,
	publishBerita,
	submitBerita
} from '../../service';
import type { Berita } from '../../types';

export type Action = Exclude<BeritaAction, 'view' | 'edit' | 'create' | 'list'>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (judul: string, status: string) => string;
		successMessage: string;
		errorMessage: string;
	};
};

export const actionConfigs: ActionConfigs = {
	publish: {
		title: TITLES.publish,
		dialogMessage: (judul, status) =>
			`Berita "${judul}" dengan status saat ini ${status} akan diterbitkan ke publik.`,
		successMessage: 'Berita berhasil dipublikasikan',
		errorMessage: 'Terjadi kesalahan saat mempublikasikan berita'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (judul, status) =>
			`Berita "${judul}" dengan status saat ini ${status} akan diarsipkan dari halaman publik.`,
		successMessage: 'Berita berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan berita'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (judul, status) =>
			`Berita "${judul}" dengan status saat ini ${status} akan dikembalikan ke status draf.`,
		successMessage: 'Berita berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan berita ke draf'
	},
	delete: {
		title: TITLES.delete,
		dialogMessage: (judul, status) =>
			`Berita "${judul}" dengan status saat ini ${status} akan dihapus secara permanen.`,
		successMessage: 'Berita berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus berita'
	},
	submit: {
		title: TITLES.submit,
		dialogMessage: (judul, status) =>
			`Berita "${judul}" dengan status saat ini ${status} akan dikirimkan untuk peninjauan.`,
		successMessage: 'Berita berhasil dikirimkan',
		errorMessage: 'Terjadi kesalahan saat mengirimkan berita'
	}
};

const queryKey = QUERY_KEYS.all;

const handleActionBerita = {
	publish: (id: string) => publishBerita(id),
	archive: (id: string) => archiveBerita(id),
	draft: (id: string) => draftBerita(id),
	delete: (id: string) => deleteBerita(id),
	submit: (id: string) => submitBerita(id)
};

export type ConfirmFormProps = { data: Berita; action: Action; onClose?: () => void };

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
			const actionFn = handleActionBerita[action];
			await sleep(2000);
			if (typeof actionFn !== 'function') {
				toast.error('Opps!!', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}
			await actionFn(data.id)
				.then(async () => {
					if (action === 'delete' && data.gambarSampul && isStorageKey(data.gambarSampul)) {
						await deleteBeritaImage(data.gambarSampul).catch(() => {});
					}
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await refetchData();
					await refetchBeritaCache().catch(() => {});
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
		data?.status !== undefined
			? STATUS_LABEL[data.status as keyof typeof STATUS_LABEL] || 'Tidak Diketahui'
			: 'Tidak Diketahui';

	return (
		<>
			<LoadingOverlay isLoading={isPending} />
			<div className='confirm-content text-muted-foreground text-sm'>
				<p>{config?.dialogMessage(data?.judul || '', statusLabel)}</p>
				<p className='text-foreground font-semibold'>Apakah Anda Yakin?</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} variant='outline'>
					Batal
				</Button>
				<Button
					disabled={isPending || !config}
					onClick={handleAction}
					variant={action === 'delete' ? 'destructive' : 'default'}
				>
					YA, Lanjutkan
				</Button>
			</div>
		</>
	);
};
