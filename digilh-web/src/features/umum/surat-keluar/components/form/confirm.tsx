'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as AGENDA_QUERY_KEYS } from '@/features/umum/agenda/constants';
import { QUERY_KEYS as PENOMORAN_QUERY_KEYS } from '@/features/umum/penomoran/constants';
import { PATHNAME as SURAT_PENGANTAR_PATHNAME } from '@/features/umum/surat-pengantar/constants';
import { Link } from '@/shared/components/ui/link';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { PATHNAME, QUERY_KEYS, type SuratKeluarAction, TITLES } from '../../constants';
import { assignRegisterNumber, deleteOneSuratKeluar, revokeRegisterNumber } from '../../service';
import type { SuratKeluar } from '../../types';

export type Action = Exclude<SuratKeluarAction, 'view' | 'edit' | 'create' | 'list'>;

type ActionConfigs = {
	[k in Action]: { title: string; label: string; successMessage: string; errorMessage: string };
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		label: 'hapus',
		successMessage: 'Surat keluar berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus surat keluar'
	},
	'register-number': {
		title: TITLES['register-number'],
		label: 'ambil nomor',
		successMessage: 'Nomor surat keluar berhasil diambil',
		errorMessage: 'Terjadi kesalahan saat mengambil nomor surat keluar'
	},
	'revoke-register-number': {
		title: TITLES['revoke-register-number'],
		label: 'batalkan nomor',
		successMessage: 'Nomor surat keluar berhasil dibatalkan',
		errorMessage: 'Terjadi kesalahan saat membatalkan nomor surat keluar'
	}
};

const queryKey = QUERY_KEYS.all;
const mutation = {
	delete: (id: string) => deleteOneSuratKeluar(id),
	'register-number': (id: string) => assignRegisterNumber(id),
	'revoke-register-number': (id: string) => revokeRegisterNumber(id)
};

export type ConfirmFormProps = { data: SuratKeluar; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isPending, startTransition] = useTransition();

	const refetcData = () => {
		const tasks: Promise<unknown>[] = [invalidateQueries(queryKey, { removeQuery: data.id })];
		if (action === 'register-number' || action === 'revoke-register-number') {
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
					await refetcData();
					handleClose();
				})
				.catch((e) => {
					const { description } = getResponseError(e);
					const errorMessage = description || config?.errorMessage;
					toast.error('Gagal', { description: errorMessage || 'Terjadi kesalahan saat memproses data' });
				});
		});
	};

	const isDisabled =
		action === 'revoke-register-number' &&
		Boolean(data.penomoran) &&
		data.noUrut !== data.penomoran?.nomorUrut;

	if (data.suratPengantar) {
		return (
			<div className='flex flex-col gap-4'>
				<div className='confirm-content'>
					<p>
						Data surat keluar <b>{data.perihal}</b> terhubung satu-ke-satu dengan{' '}
						<strong>Surat Pengantar</strong>. Aksi <strong>{config?.label}</strong> harus dilakukan
						melalui modul Surat Pengantar agar keduanya tetap sinkron.
					</p>
				</div>
				<div className='confirm-actions'>
					<Button onClick={handleClose} type='button' variant='destructive'>
						Kembali
					</Button>
					<Button
						nativeButton={false}
						render={
							<Link href={`${SURAT_PENGANTAR_PATHNAME}/${data.suratPengantar.id}/confirm/${action}`} />
						}
					>
						Lanjutkan di Surat Pengantar
					</Button>
				</div>
			</div>
		);
	}

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.label || 'Memproses'}...</LoadingOverlay>
			<div className='flex flex-col gap-4'>
				<div className='confirm-content'>
					{!isDisabled ? (
						<p>
							Apakah anda yakin ingin <strong>{config?.label}</strong> surat keluar perihal{' '}
							<b>{data.perihal}</b>?
						</p>
					) : (
						<p>
							Tidak dapat membatalkan nomor surat harus batalkan surat keluar dengan nomor surat{' '}
							<b>{data.penomoran?.nomorUrut}</b> terlebih dahulu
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
