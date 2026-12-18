'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as AGENDA_QUERY_KEYS } from '@/features/umum/agenda/constants';
import { QUERY_KEYS as PENOMORAN_QUERY_KEYS } from '@/features/umum/penomoran/constants';
import { QUERY_KEYS as SURAT_KELUAR_QUERY_KEYS } from '@/features/umum/surat-keluar/constants';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, QUERY_KEYS, type SuratPengantarAction, TITLES } from '../../constants';
import { assignRegisterNumber, deleteOneSuratPengantar, revokeRegisterNumber } from '../../service';
import type { SuratPengantar } from '../../types';

export type Action = Exclude<
	SuratPengantarAction,
	'view' | 'edit' | 'create' | 'list' | 'terima' | 'cetak'
>;

type ActionConfigs = {
	[k in Action]: { title: string; label: string; successMessage: string; errorMessage: string };
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		label: 'hapus',
		successMessage: 'Surat pengantar berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus surat pengantar'
	},
	'register-number': {
		title: TITLES['register-number'],
		label: 'ambil nomor',
		successMessage: 'Nomor surat pengantar berhasil diambil',
		errorMessage: 'Terjadi kesalahan saat mengambil nomor surat pengantar'
	},
	'revoke-register-number': {
		title: TITLES['revoke-register-number'],
		label: 'batalkan nomor',
		successMessage: 'Nomor surat pengantar berhasil dibatalkan',
		errorMessage: 'Terjadi kesalahan saat membatalkan nomor surat pengantar'
	}
};

const queryKey = QUERY_KEYS.all;
const mutation = {
	delete: (id: string) => deleteOneSuratPengantar(id),
	'register-number': (id: string) => assignRegisterNumber(id),
	'revoke-register-number': (id: string) => revokeRegisterNumber(id)
};

export type ConfirmFormProps = { data: SuratPengantar; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const refetchData = () => {
		const tasks: Promise<unknown>[] = [invalidateQueries(queryKey, { removeQuery: data.id })];
		if (action === 'register-number' || action === 'revoke-register-number') {
			// Hapus cache (isIntercept: false) karena query list memakai refetchOnMount: false
			// dan staleTime 1 jam, sehingga invalidate aktif saja tidak memicu refetch saat berpindah halaman.
			tasks.push(
				invalidateQueries(SURAT_KELUAR_QUERY_KEYS.all, { isIntercept: false }),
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
				toast.error('Gagal', {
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
					const { description } = getResponseError(e);
					toast.error('Gagal', {
						description: description || config?.errorMessage || 'Terjadi kesalahan saat memproses data'
					});
				});
		});
	};

	const isDisabled =
		action === 'revoke-register-number' &&
		Boolean(data.penomoran) &&
		data.noUrut !== data.penomoran?.nomorUrut;

	const displayLabel = data.perihal || data.tujuan[0] || data.id;

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.label || 'Memproses'}...</LoadingOverlay>
			<div className='flex flex-col gap-4'>
				<div className='confirm-content'>
					{!isDisabled ? (
						<p>
							Apakah anda yakin ingin <strong>{config?.label}</strong> surat pengantar{' '}
							<b>{displayLabel}</b>?
						</p>
					) : (
						<p>
							Tidak dapat membatalkan nomor surat. Harap batalkan surat pengantar dengan nomor urut{' '}
							<b>{data.penomoran?.nomorUrut}</b> terlebih dahulu.
						</p>
					)}
				</div>
				<div className='confirm-actions'>
					<Button disabled={isPending} onClick={handleClose} variant='destructive'>
						Kembali
					</Button>
					<Button disabled={isPending || isDisabled || !config} onClick={onSubmit}>
						Ya, {config?.label}
					</Button>
				</div>
			</div>
		</>
	);
};
