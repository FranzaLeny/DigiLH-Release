'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS } from '../../constants';
import { deletePresensiFile, deletePresensiHariLibur } from '../../service';
import type { PresensiHariLiburDetail } from '../../types';

export type HariLiburConfirmFormProps = { data: PresensiHariLiburDetail; onClose?: () => void };

export const HariLiburConfirmForm = ({ data, onClose }: HariLiburConfirmFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleAction = () => {
		startTransition(async () => {
			try {
				await deletePresensiHariLibur(data.id);
				if (data.dokumenUrl) {
					const key = data.dokumenUrl.replace(/^\//, '');
					await deletePresensiFile(key);
				}
				toast.success('Berhasil', { description: 'Hari libur berhasil dihapus' });
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
				onClose?.();
			} catch (e) {
				const { description } = getResponseError(e);
				toast.error('Opps!!', {
					description: description || 'Terjadi kesalahan saat menghapus hari libur'
				});
			}
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>Menghapus...</LoadingOverlay>
			<div className='confirm-content space-y-4 p-4'>
				<p className='text-muted-foreground text-sm'>
					Hari libur <strong>{data.nama}</strong> ({data.tanggal.length} tanggal) akan dihapus secara
					permanen.
				</p>
				<p className='text-sm font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='confirm-actions mt-4 flex justify-end gap-3 border-t pt-4'>
				<Button disabled={isPending} onClick={onClose} variant='destructive'>
					Kembali
				</Button>
				<Button disabled={isPending} onClick={handleAction}>
					YA
				</Button>
			</div>
		</>
	);
};
