'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS } from '../../constants';
import { deletePresensiAbsen, deletePresensiFile, updatePresensiAbsen } from '../../service';
import type { PresensiAbsenDetail } from '../../types';

export type AbsenConfirmAction = 'approve' | 'reject' | 'revertToPending' | 'delete';

type ActionConfigs = {
	[k in AbsenConfirmAction]: {
		title: string;
		dialogMessage: (name: string, dateCount: number) => string;
		successMessage: string;
		errorMessage: string;
		statusValue?: number;
	};
};

export const actionConfigs: ActionConfigs = {
	approve: {
		title: 'Setujui Pengajuan Absen',
		dialogMessage: (name, count) =>
			`Pengajuan absen pegawai ${name} selama ${count} hari akan DISETUJUI.`,
		successMessage: 'Pengajuan absen berhasil disetujui.',
		errorMessage: 'Terjadi kesalahan saat menyetujui pengajuan absen.',
		statusValue: STATUS.APPROVED
	},
	reject: {
		title: 'Tolak Pengajuan Absen',
		dialogMessage: (name, count) =>
			`Pengajuan absen pegawai ${name} selama ${count} hari akan DITOLAK.`,
		successMessage: 'Pengajuan absen berhasil ditolak.',
		errorMessage: 'Terjadi kesalahan saat menolak pengajuan absen.',
		statusValue: STATUS.REJECTED
	},
	revertToPending: {
		title: 'Kembalikan Pengajuan ke Pending',
		dialogMessage: (name, count) =>
			`Status pengajuan absen pegawai ${name} selama ${count} hari akan dikembalikan menjadi MENUNGGU VERIFIKASI (PENDING).`,
		successMessage: 'Pengajuan absen berhasil dikembalikan ke Pending.',
		errorMessage: 'Terjadi kesalahan saat mengembalikan status pengajuan absen.',
		statusValue: STATUS.PENDING
	},
	delete: {
		title: 'Hapus / Batalkan Pengajuan Absen',
		dialogMessage: (name, count) =>
			`Pengajuan absen pegawai ${name} selama ${count} hari akan dihapus/dibatalkan secara permanen.`,
		successMessage: 'Pengajuan absen berhasil batalkan/dihapus.',
		errorMessage: 'Terjadi kesalahan saat membatalkan pengajuan absen.'
	}
};

export type AbsenConfirmFormProps = {
	data: PresensiAbsenDetail;
	action: AbsenConfirmAction;
	onClose?: () => void;
};

export const AbsenConfirmForm = ({ data, action, onClose }: AbsenConfirmFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const handleClose = () => (onClose ? onClose() : back());
	const [isPending, startTransition] = useTransition();

	const config = actionConfigs[action];

	const handleAction = () => {
		const id = data.id;
		if (!id) return;
		startTransition(async () => {
			try {
				if (action === 'delete') {
					await deletePresensiAbsen(id);
					if (data.dokumenUrl) {
						const key = data.dokumenUrl.replace(/^\//, '');
						await deletePresensiFile(key);
					}
				} else {
					const statusValue = config.statusValue;
					if (statusValue !== undefined) {
						await updatePresensiAbsen(id, { status: statusValue });
					}
				}
				toast.success('Berhasil', { description: config?.successMessage });
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
				handleClose();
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
				<p className='text-muted-foreground text-sm'>
					{config?.dialogMessage(data.pegawai?.nama || 'Pegawai Terdaftar', data.tanggal.length)}
				</p>
				<p className='text-sm font-bold'>Apakah Anda Yakin?</p>
			</div>
			<div className='confirm-actions mt-4 flex justify-end gap-3 border-t pt-4'>
				<Button disabled={isPending} onClick={handleClose} variant='destructive'>
					Kembali
				</Button>
				<Button disabled={isPending || !config} onClick={handleAction}>
					YA
				</Button>
			</div>
		</>
	);
};
