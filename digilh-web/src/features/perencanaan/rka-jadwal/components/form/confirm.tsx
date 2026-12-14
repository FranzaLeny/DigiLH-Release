'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as RKA_SUBGIAT_QUERY_KEYS } from '@/features/perencanaan/rka-sub-kegiatan/constants';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS, TITLES } from '../../constants';
import {
	activateRkaJadwal,
	archiveRkaJadwal,
	deactivateRkaJadwal,
	deleteRkaJadwal,
	draftRkaJadwal,
	lockRkaJadwal
} from '../../service';
import type { RkaJadwal } from '../../types';

export type Action = 'delete' | 'lock' | 'activate' | 'deactivate' | 'draft' | 'archive';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (namaSubTahap: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		dialogMessage: (namaSubTahap) => `Jadwal RKA ${namaSubTahap} akan dihapus secara permanen.`,
		successMessage: 'Data jadwal RKA berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus data jadwal RKA',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	lock: {
		title: TITLES.lock,
		dialogMessage: (namaSubTahap) => `Jadwal RKA ${namaSubTahap} akan dikunci.`,
		successMessage: 'Data jadwal RKA berhasil dikunci',
		errorMessage: 'Terjadi kesalahan saat mengunci data jadwal RKA',
		buttonLabel: 'Kunci',
		variant: 'default'
	},
	activate: {
		title: TITLES.activate,
		dialogMessage: (namaSubTahap) => `Jadwal RKA ${namaSubTahap} akan diaktifkan.`,
		successMessage: 'Data jadwal RKA berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan data jadwal RKA',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	deactivate: {
		title: TITLES.deactivate,
		dialogMessage: (namaSubTahap) => `Jadwal RKA ${namaSubTahap} akan dinonaktifkan.`,
		successMessage: 'Data jadwal RKA berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan data jadwal RKA',
		buttonLabel: 'Nonaktifkan',
		variant: 'destructive'
	},
	draft: {
		title: TITLES.draft,
		dialogMessage: (namaSubTahap) => `Jadwal RKA ${namaSubTahap} akan dikembalikan ke draf.`,
		successMessage: 'Data jadwal RKA berhasil dikembalikan ke draf',
		errorMessage: 'Terjadi kesalahan saat mengembalikan data jadwal RKA ke draf',
		buttonLabel: 'Drafkan',
		variant: 'default'
	},
	archive: {
		title: TITLES.archive,
		dialogMessage: (namaSubTahap) => `Jadwal RKA ${namaSubTahap} akan diarsipkan.`,
		successMessage: 'Data jadwal RKA berhasil diarsipkan',
		errorMessage: 'Terjadi kesalahan saat mengarsipkan data jadwal RKA',
		buttonLabel: 'Arsipkan',
		variant: 'default'
	}
};

const SERVICES: Record<Action, (id: string, deactivateId?: string) => Promise<unknown>> = {
	delete: (id) => deleteRkaJadwal(id),
	activate: (id, deactivateId) => activateRkaJadwal(id, deactivateId),
	deactivate: (id) => deactivateRkaJadwal(id),
	lock: (id) => lockRkaJadwal(id),
	draft: (id) => draftRkaJadwal(id),
	archive: (id) => archiveRkaJadwal(id)
};

export const ConfirmForm = ({
	data,
	action,
	onClose,
	rkaJadwalActiveId
}: {
	data: RkaJadwal;
	action: Action;
	onClose?: () => void;
	rkaJadwalActiveId?: string;
}) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => {
		if (onClose) return onClose();
		router.back();
	};

	const config = actionConfigs[action];

	const handleAction = () => {
		startTransition(async () => {
			const serviceFn = SERVICES[action];
			if (typeof serviceFn !== 'function') {
				toast.error('Gagal', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}

			await serviceFn(data.id, rkaJadwalActiveId)
				.then(async () => {
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
					await Promise.all([
						invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id }),
						invalidateQueries(RKA_SUBGIAT_QUERY_KEYS.all, { removeQuery: data?.id })
					]);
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

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<div className='confirm-content'>
				<p>{config?.dialogMessage(data.namaSubTahap)}</p>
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
