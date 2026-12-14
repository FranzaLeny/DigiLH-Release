'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS } from '../../constants';
import { deletePresensiLog, revokePresensiLogVerification } from '../../service';
import type { PresensiLog } from '../../types';

export type Action = 'delete' | 'revokeVerification';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (name: string, date: string) => string;
		successMessage: string;
		errorMessage: string;
	};
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: 'Hapus Log Presensi',
		dialogMessage: (name, date) =>
			`Log presensi pegawai ${name} pada tanggal ${date} akan dihapus secara permanen.`,
		successMessage: 'Log presensi berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus log presensi'
	},
	revokeVerification: {
		title: 'Batal Verifikasi Presensi',
		dialogMessage: (name, date) =>
			`Verifikasi presensi pegawai ${name} pada tanggal ${date} akan dibatalkan. Status akan di-reset kembali ke status semula.`,
		successMessage: 'Verifikasi berhasil dibatalkan',
		errorMessage: 'Terjadi kesalahan saat membatalkan verifikasi presensi'
	}
};

export type ConfirmFormProps = { data: PresensiLog; action: Action; onClose?: () => void };

export const ConfirmForm = ({ data, action, onClose }: ConfirmFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const refetchData = () => invalidateQueries(QUERY_KEYS.logs(), { removeQuery: data.id });
	const config = actionConfigs[action];

	const handleAction = () => {
		startTransition(async () => {
			try {
				if (action === 'delete') {
					await deletePresensiLog(data.id);
				} else if (action === 'revokeVerification') {
					await revokePresensiLogVerification(data.id);
				}
				toast.success('Berhasil', { description: config?.successMessage });
				await refetchData();
				onClose?.();
			} catch (e) {
				const { description } = getResponseError(e);
				toast.error('Opps!!', { description: description || config?.errorMessage });
			}
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content space-y-4 p-4'>
				<p>{config?.dialogMessage(data?.pegawai?.nama || '', data?.tanggal || '')}</p>
				<p className='text-sm font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='confirm-actions mt-4 flex justify-end gap-3 border-t pt-4'>
				<Button disabled={isPending} onClick={onClose} variant='destructive'>
					Kembali
				</Button>
				<Button disabled={isPending || !config} onClick={handleAction}>
					YA
				</Button>
			</div>
		</>
	);
};
