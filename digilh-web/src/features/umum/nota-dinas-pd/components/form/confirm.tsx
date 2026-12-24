'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as PENOMORAN_QUERY_KEYS } from '@/features/umum/penomoran/constants';
import { QUERY_KEYS as SURAT_KELUAR_QUERY_KEYS } from '@/features/umum/surat-keluar/constants';
import { DateField } from '@/shared/components/field/date';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { type NotaDinasPdAction, PATHNAME, QUERY_KEYS, TITLES } from '../../constants';
import { deleteNotaDinasPdApi, registerNotaDinasPdApi, revokeNotaDinasPdApi } from '../../service';
import type { NotaDinasPdDetail } from '../../types';

export type ConfirmAction = Extract<
	NotaDinasPdAction,
	'delete' | 'register-number' | 'revoke-register-number'
>;

type ActionConfig = {
	title: string;
	label: string;
	description: string;
	successMessage: string;
	errorMessage: string;
	destructive?: boolean;
};

export const actionConfigs: Record<ConfirmAction, ActionConfig> = {
	'register-number': {
		title: TITLES['register-number'],
		label: 'Ambil Nomor',
		description:
			'Nota Dinas akan mengambil nomor urut dari buku register Surat Keluar, dicatat ke Surat Keluar, dan dikunci sehingga tidak dapat diubah.',
		successMessage: 'Nomor Nota Dinas berhasil diregister.',
		errorMessage: 'Gagal meregister nomor Nota Dinas.'
	},
	'revoke-register-number': {
		title: TITLES['revoke-register-number'],
		label: 'Batalkan Nomor',
		description:
			'Nomor register akan dibatalkan, entri Surat Keluar terkait akan dihapus, dan Nota Dinas dikembalikan ke status Draft.',
		successMessage: 'Nomor Nota Dinas berhasil dibatalkan.',
		errorMessage: 'Gagal membatalkan nomor Nota Dinas.',
		destructive: true
	},
	delete: {
		title: TITLES.delete,
		label: 'Hapus Draft',
		description: 'Draft Nota Dinas beserta data pelaksananya akan dihapus secara permanen.',
		successMessage: 'Draft Nota Dinas berhasil dihapus.',
		errorMessage: 'Gagal menghapus Draft Nota Dinas.',
		destructive: true
	}
};

export const ConfirmForm = ({
	data,
	action,
	onClose
}: {
	data: NotaDinasPdDetail;
	action: ConfirmAction;
	onClose?: () => void;
}) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();
	const [tanggal, setTanggal] = useState<string>(data.tanggal ?? '');
	const config = actionConfigs[action];

	const handleClose = () => {
		if (onClose) return onClose();
		router.back();
	};

	const handleConfirm = () =>
		startTransition(async () => {
			try {
				if (action === 'register-number') {
					if (!tanggal.trim()) {
						toast.error('Gagal', {
							description: 'Tanggal Nota Dinas wajib diisi terlebih dahulu sebelum mengambil nomor.'
						});
						return;
					}
					await registerNotaDinasPdApi(data.id, { tanggal: tanggal.trim() });
					toast.success('Berhasil', { description: config.successMessage });
					handleClose();
					void Promise.all([
						invalidateQueries(QUERY_KEYS.all),
						invalidateQueries(SURAT_KELUAR_QUERY_KEYS.all),
						invalidateQueries(PENOMORAN_QUERY_KEYS.all)
					]);
				} else if (action === 'revoke-register-number') {
					await revokeNotaDinasPdApi(data.id);
					toast.success('Berhasil', { description: config.successMessage });
					handleClose();
					void Promise.all([
						invalidateQueries(QUERY_KEYS.all),
						invalidateQueries(SURAT_KELUAR_QUERY_KEYS.all),
						invalidateQueries(PENOMORAN_QUERY_KEYS.all)
					]);
				} else {
					await deleteNotaDinasPdApi(data.id);
					toast.success('Berhasil', { description: config.successMessage });
					if (onClose) onClose();
					else router.push(PATHNAME);
					void invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id });
				}
			} catch (e) {
				const { description } = getResponseError(e);
				toast.error('Gagal', { description: description || config.errorMessage });
			}
		});

	return (
		<div className='relative'>
			<LoadingOverlay isLoading={isPending}>Memproses...</LoadingOverlay>
			<div className='confirm-content'>
				<p className='font-medium'>{data.perihal}</p>
				<p className='text-muted-foreground'>{config.description}</p>
				{action === 'register-number' ? (
					<DateField
						description='Wajib diisi terlebih dahulu sebelum registrasi nomor.'
						isClearable={false}
						label='Tanggal Nota Dinas / TTD'
						onValueChange={(val) => setTanggal(typeof val === 'string' ? val : '')}
						required
						value={tanggal}
					/>
				) : null}
			</div>
			<div className='confirm-actions'>
				<Button
					disabled={isPending}
					onClick={() => (onClose ? onClose() : router.back())}
					type='button'
					variant='outline'
				>
					Kembali
				</Button>
				<Button
					disabled={isPending || (action === 'register-number' && !tanggal.trim())}
					onClick={handleConfirm}
					type='button'
					variant={config.destructive ? 'destructive' : 'default'}
				>
					{config.label}
				</Button>
			</div>
		</div>
	);
};
