'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as AGENDA_QUERY_KEYS } from '@/features/umum/agenda/constants';
import { QUERY_KEYS as PENOMORAN_QUERY_KEYS } from '@/features/umum/penomoran/constants';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, QUERY_KEYS, type SuratMasukAction, TITLES } from '../../constants';
import { deleteOneSuratMasuk, lockSuratMasuk, unlockSuratMasuk } from '../../service';
import type { SuratMasuk } from '../../types';

export type Action = Exclude<
	SuratMasukAction,
	'view' | 'edit' | 'create' | 'list' | 'disposisi' | 'tandaTerima'
>;

type ActionConfigs = {
	[k in Action]: { title: string; label: string; successMessage: string; errorMessage: string };
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		label: 'hapus',
		successMessage: 'Surat masuk berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus surat masuk'
	},
	lock: {
		title: TITLES.lock,
		label: 'kunci dan ambil nomor urut',
		successMessage: 'Surat masuk berhasil dikunci dan nomor urut dibuat',
		errorMessage: 'Terjadi kesalahan saat mengunci surat masuk'
	},
	unlock: {
		title: TITLES.unlock,
		label: 'batalkan kunci',
		successMessage: 'Kunci surat masuk berhasil dibatalkan',
		errorMessage: 'Terjadi kesalahan saat membatalkan kunci surat masuk'
	}
};

const queryKey = QUERY_KEYS.all;
const mutation = {
	delete: (id: string) => deleteOneSuratMasuk(id),
	lock: (id: string) => lockSuratMasuk(id),
	unlock: (id: string) => unlockSuratMasuk(id)
};

export type ConfirmFormProps = { data: SuratMasuk; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const refetchData = () => {
		const tasks: Promise<unknown>[] = [invalidateQueries(queryKey, { removeQuery: data.id })];
		if (action === 'lock' || action === 'unlock') {
			tasks.push(
				invalidateQueries(PENOMORAN_QUERY_KEYS.all, { isIntercept: false }),
				invalidateQueries(AGENDA_QUERY_KEYS.all, { isIntercept: false })
			);
		}
		return Promise.all(tasks);
	};
	const config = actionConfigs[action];

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const onSubmit = () => {
		startTransition(async () => {
			const mutator = mutation[action];
			if (typeof mutator !== 'function') {
				toast.error('Opps!!', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}
			await mutator(data.id)
				.then(async () => {
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await refetchData();
					handleClose();
				})
				.catch((e) => {
					toast.error('Gagal', { description: getResponseError(e).description || config?.errorMessage });
				});
		});
	};

	return (
		<>
			{isPending && <LoadingOverlay />}
			<div className='confirm-content'>
				<p className='text-muted-foreground text-sm'>
					Apakah Anda yakin ingin <span className='text-foreground font-medium'>{config?.label}</span>{' '}
					surat masuk nomor <span className='text-foreground font-medium'>{data.noSurat}</span> (
					{data.pengirim})?
				</p>
			</div>
			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button
					disabled={isPending}
					onClick={onSubmit}
					type='button'
					variant={action === 'delete' ? 'destructive' : 'default'}
				>
					Ya, Lanjutkan
				</Button>
			</div>
		</>
	);
};
