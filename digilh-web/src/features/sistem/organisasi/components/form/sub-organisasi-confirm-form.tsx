'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { revalidateOrganisasi } from '../../actions';
import { PATHNAME, QUERY_KEYS } from '../../constants';
import { deleteSubOrganisasi } from '../../service';
import type { SubOrganisasiRow } from '../../types';

export type Action = 'delete';

type SubOrganisasiConfirmFormProps = { data: SubOrganisasiRow; onClose?: () => void };

export const SubOrganisasiConfirmForm = ({ data, onClose }: SubOrganisasiConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const handleDelete = () => {
		startTransition(async () => {
			await deleteSubOrganisasi(data.id)
				.then(async () => {
					await invalidateQueries(QUERY_KEYS.all);
					await revalidateOrganisasi().catch(() => {});
					toast.success('Berhasil', { description: `Bidang "${data.nama}" berhasil dihapus` });
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					toast.error('Gagal', {
						description: description || 'Terjadi kesalahan saat menghapus sub-organisasi'
					});
				});
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>Menghapus Sub-Organisasi...</LoadingOverlay>
			<div className='confirm-content'>
				<p>
					Bidang/Sub-Organisasi <span className='text-foreground font-semibold'>{data.nama}</span> akan
					dihapus secara permanen.
				</p>
				<p className='text-foreground font-bold'>Apakah Anda yakin ingin melanjutkan?</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} variant='destructive'>
					Batal
				</Button>
				<Button disabled={isPending} onClick={handleDelete}>
					Ya, Hapus
				</Button>
			</div>
		</>
	);
};
