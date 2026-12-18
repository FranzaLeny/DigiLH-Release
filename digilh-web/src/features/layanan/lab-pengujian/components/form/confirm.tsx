'use client';

import { AlertTriangleIcon, CheckCircle2Icon, RotateCcwIcon, Trash2Icon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as PENOMORAN_QUERY_KEYS } from '@/features/umum/penomoran/constants';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { formatDate } from '@/shared/utils/date';
import { type LabPengujianAction, PATHNAME, QUERY_KEYS, TITLES } from '../../constants';
import {
	assignPengujianRegisterNumber,
	deletePengujian,
	getStatusMutuFromSkorPij,
	revokePengujianRegisterNumber
} from '../../service';
import type { LabPengujianDetailData } from '../../types';
import { StatusMutuBadge } from '../common/status-mutu-badge';

export type Action = Exclude<LabPengujianAction, 'view' | 'edit' | 'create' | 'list'>;

type ActionConfigs = {
	[k in Action]: {
		title: string;
		label: string;
		dialogMessage: (nomor: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

export const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.delete,
		label: 'hapus',
		dialogMessage: (nomor) =>
			`Data laporan hasil uji (LHU) "${nomor}" akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.`,
		successMessage: 'Laporan hasil uji berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus laporan hasil uji',
		buttonLabel: 'Hapus Laporan',
		variant: 'destructive'
	},
	'register-number': {
		title: TITLES['register-number'],
		label: 'ambil nomor',
		dialogMessage: (nomor) =>
			`Dokumen LHU "${nomor}" akan mengambil nomor urut resmi dari Buku Agenda Penomoran dan status akan terkunci menjadi Terdaftar.`,
		successMessage: 'Nomor LHU berhasil diambil',
		errorMessage: 'Terjadi kesalahan saat mengambil nomor LHU',
		buttonLabel: 'Ambil Nomor LHU',
		variant: 'default'
	},
	'revoke-register-number': {
		title: TITLES['revoke-register-number'],
		label: 'batalkan nomor',
		dialogMessage: (nomor) =>
			`Nomor resmi LHU "${nomor}" akan dibatalkan dan status dokumen akan dikembalikan menjadi Draft agar dapat diedit kembali.`,
		successMessage: 'Nomor LHU berhasil dibatalkan',
		errorMessage: 'Terjadi kesalahan saat membatalkan nomor LHU',
		buttonLabel: 'Batalkan Nomor LHU',
		variant: 'destructive'
	}
};

const SERVICES: Record<
	Action,
	(id: string) => Promise<LabPengujianDetailData | { deleted: boolean }>
> = {
	delete: deletePengujian,
	'register-number': assignPengujianRegisterNumber,
	'revoke-register-number': revokePengujianRegisterNumber
};

export type ConfirmFormProps = {
	data: LabPengujianDetailData;
	action: Action;
	onClose?: () => void;
};

export const ConfirmForm = ({ data, onClose, action }: ConfirmFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const config = actionConfigs[action];

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const onConfirm = () => {
		startTransition(async () => {
			const serviceFn = SERVICES[action];
			if (!serviceFn) {
				toast.error('Gagal', { description: 'Tindakan tidak valid' });
				return handleClose();
			}

			await serviceFn(data.id)
				.then(async () => {
					const tasks: Promise<unknown>[] = [
						invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id })
					];
					if (action === 'register-number' || action === 'revoke-register-number') {
						tasks.push(invalidateQueries(PENOMORAN_QUERY_KEYS.all, { isIntercept: false }));
					}
					await Promise.all(tasks);
					toast.success('Berhasil', { description: config.successMessage });
					handleClose();
				})
				.catch((error) => {
					const { description } = getResponseError(error);
					toast.error('Gagal', { description: description || config.errorMessage });
				});
		});
	};

	const displayNomor = data.nomor ?? (data.nomorUrut ? `LHU #${data.nomorUrut}` : 'Draft LHU');

	const isDisabled =
		action === 'revoke-register-number' &&
		data.nomorUrut !== null &&
		data.penomoran?.nomorUrut !== undefined &&
		data.nomorUrut !== data.penomoran.nomorUrut;

	return (
		<>
			<LoadingOverlay isLoading={isPending} />
			{action === 'register-number' && (
				<div className='mx-4 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'>
					<CheckCircle2Icon className='mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400' />
					<div className='space-y-1'>
						<p className='font-semibold'>Registrasi Nomor LHU</p>
						<p className='text-xs leading-relaxed opacity-90'>{config.dialogMessage(displayNomor)}</p>
					</div>
				</div>
			)}

			{action === 'revoke-register-number' && (
				<div className='form-content flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'>
					<AlertTriangleIcon className='mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400' />
					<div className='space-y-1'>
						<p className='font-semibold'>Pembatalan Nomor LHU</p>
						<p className='text-xs leading-relaxed opacity-90'>{config.dialogMessage(displayNomor)}</p>
						{isDisabled && (
							<p className='mt-2 font-medium text-rose-600 dark:text-rose-400'>
								Perhatian: LHU ini bukan nomor urut terakhir pada Buku Agenda Penomoran. Pembatalan harus
								dilakukan berurutan dari nomor urut terakhir ({data.penomoran?.nomorUrut}).
							</p>
						)}
					</div>
				</div>
			)}

			{action === 'delete' && (
				<div className='border-destructive/20 bg-destructive/5 text-destructive mx-4 flex items-start gap-3 rounded-lg border p-3 text-sm'>
					<AlertTriangleIcon className='mt-0.5 size-5 shrink-0' />
					<div className='space-y-1'>
						<p className='font-semibold'>Konfirmasi Penghapusan Laporan Hasil Uji</p>
						<p className='text-xs leading-relaxed opacity-90'>{config.dialogMessage(displayNomor)}</p>
					</div>
				</div>
			)}

			<div className='form-content'>
				<ReadonlyField label='Nomor LHU' value={displayNomor} />
				<ReadonlyField label='Lokasi / Titik Pantau' value={data.namaLokasi || '-'} />
				<ReadonlyField
					label='Tanggal Sampling'
					value={data.tanggalSampling ? formatDate(data.tanggalSampling, 'PP') : '-'}
				/>
				<div className='flex items-center justify-between border-t pt-2 text-xs'>
					<span className='text-muted-foreground font-medium'>Status Mutu Air (Pij):</span>
					<StatusMutuBadge
						showScore
						skorPij={data.skorPij}
						statusMutu={getStatusMutuFromSkorPij(data.skorPij)}
					/>
				</div>
			</div>

			<div className='form-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button
					className='gap-1.5'
					disabled={isPending || isDisabled}
					onClick={onConfirm}
					type='button'
					variant={config.variant || 'default'}
				>
					{action === 'register-number' && <CheckCircle2Icon className='size-4' />}
					{action === 'revoke-register-number' && <RotateCcwIcon className='size-4' />}
					{action === 'delete' && <Trash2Icon className='size-4' />}
					{config.buttonLabel}
				</Button>
			</div>
		</>
	);
};

// Aliases for compatibility
export const PengujianConfirmForm = ConfirmForm;
