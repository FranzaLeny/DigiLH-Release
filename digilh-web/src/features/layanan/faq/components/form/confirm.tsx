'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { revalidateFaq } from '../../actions';
import { PATHNAME, QUERY_KEYS, TITLES } from '../../constants';
import { activateFaq, archiveFaq, deactivateFaq, deleteFaq, draftFaq } from '../../service';
import type { FaqRow } from '../../types';

export type Action = 'delete' | 'activate' | 'deactivate' | 'draft' | 'archive';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (pertanyaan: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (pertanyaan) => `Pertanyaan FAQ "${pertanyaan}" akan dihapus secara permanen.`,
		successMessage: 'FAQ berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus FAQ',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	activate: {
		title: TITLES.activate,
		dialogMessage: (pertanyaan) =>
			`Pertanyaan FAQ "${pertanyaan}" akan diaktifkan dan tampil di halaman publik.`,
		successMessage: 'FAQ berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan FAQ',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (pertanyaan) => `Pertanyaan FAQ "${pertanyaan}" akan dinonaktifkan.`,
		successMessage: 'FAQ berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan FAQ',
		buttonLabel: 'Nonaktifkan',
		variant: 'default'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (pertanyaan) => `Pertanyaan FAQ "${pertanyaan}" akan dikembalikan ke status draf.`,
		successMessage: 'FAQ berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan FAQ ke draf',
		buttonLabel: 'Drafkan',
		variant: 'default'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (pertanyaan) => `Pertanyaan FAQ "${pertanyaan}" akan diarsipkan.`,
		successMessage: 'FAQ berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan FAQ',
		buttonLabel: 'Arsipkan',
		variant: 'default'
	}
};

const SERVICES: Record<Action, (id: string) => Promise<unknown>> = {
	delete: deleteFaq,
	activate: activateFaq,
	deactivate: deactivateFaq,
	draft: draftFaq,
	archive: archiveFaq
};

export type ConfirmFormProps = { data: FaqRow; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const config = actionConfigs[action];

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const handleAction = () => {
		startTransition(async () => {
			const serviceFn = SERVICES[action];
			if (typeof serviceFn !== 'function') {
				toast.error('Gagal', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses aksi'
				});
				return handleClose();
			}

			await serviceFn(data.id)
				.then(async () => {
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
					await revalidateFaq().catch(() => {});
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Gagal', {
						description:
							description || config?.errorMessage || 'Terjadi kesalahan saat memproses data FAQ'
					});
				});
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending} />
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data.pertanyaan)}</p>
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
