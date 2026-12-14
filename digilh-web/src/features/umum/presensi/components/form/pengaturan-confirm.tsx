'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import { type InputDeactivateSchema, PresensiDeactivateSchema } from '../../schema';
import {
	activatePresensiPengaturan,
	deactivatePresensiPengaturan,
	deletePresensiPengaturan,
	draftPresensiPengaturan
} from '../../service';
import type { PresensiPengaturan } from '../../types';

export type SettingsConfirmAction = 'activate' | 'deactivate' | 'draft' | 'delete';

type ActionConfigs = {
	[k in SettingsConfirmAction]: {
		title: string;
		dialogMessage: (name: string) => string;
		successMessage: string;
		errorMessage: string;
		statusValue: number;
	};
};

export const actionConfigs: ActionConfigs = {
	activate: {
		title: 'Aktifkan Pengaturan Geofence',
		dialogMessage: (name) =>
			`Pengaturan geofence untuk SKPD ${name} akan diaktifkan. Sistem secara otomatis akan menonaktifkan pengaturan presensi aktif lama pada SKPD yang sama.`,
		successMessage: 'Pengaturan presensi berhasil diaktifkan.',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan pengaturan presensi.',
		statusValue: STATUS.ACTIVE
	},
	deactivate: {
		title: 'Nonaktifkan Pengaturan Geofence',
		dialogMessage: (name) =>
			`Pengaturan geofence untuk SKPD ${name} akan dinonaktifkan. Anda harus memasukkan tanggal berakhir pengaturan presensi ini.`,
		successMessage: 'Pengaturan presensi berhasil dinonaktifkan.',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan pengaturan presensi.',
		statusValue: STATUS.INACTIVE
	},
	draft: {
		title: 'Kembalikan Pengaturan ke Draft',
		dialogMessage: (name) =>
			`Pengaturan geofence untuk SKPD ${name} akan dikembalikan ke status Draft.`,
		successMessage: 'Pengaturan presensi berhasil dikembalikan ke Draft.',
		errorMessage: 'Terjadi kesalahan saat mengembalikan pengaturan presensi ke Draft.',
		statusValue: STATUS.DRAFT
	},
	delete: {
		title: 'Hapus Pengaturan Geofence',
		dialogMessage: (name) =>
			`Pengaturan geofence untuk SKPD ${name} yang berstatus Draft akan dihapus secara permanen dari sistem.`,
		successMessage: 'Pengaturan presensi berhasil dihapus.',
		errorMessage: 'Terjadi kesalahan saat menghapus pengaturan presensi.',
		statusValue: STATUS.DRAFT
	}
};

export type PengaturanConfirmFormProps = {
	data: PresensiPengaturan;
	action: SettingsConfirmAction;
	onClose?: () => void;
};

export const PengaturanConfirmForm = ({ data, action, onClose }: PengaturanConfirmFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const refetchData = () => invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
	const config = actionConfigs[action];

	const { control, handleSubmit } = useForm<InputDeactivateSchema>({
		resolver: zodResolver(PresensiDeactivateSchema),
		defaultValues: { tanggalBerakhir: '' }
	});

	const handleAction = (formData?: InputDeactivateSchema) => {
		const id = data.id;
		if (!id) return;
		startTransition(async () => {
			try {
				if (action === 'activate') {
					await activatePresensiPengaturan(id);
				} else if (action === 'deactivate') {
					if (!formData?.tanggalBerakhir) {
						toast.error('Tanggal Berakhir wajib diisi');
						return;
					}
					await deactivatePresensiPengaturan(id, formData.tanggalBerakhir);
				} else if (action === 'draft') {
					await draftPresensiPengaturan(id);
				} else if (action === 'delete') {
					await deletePresensiPengaturan(id);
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

	const onSubmit = (formData: InputDeactivateSchema) => {
		handleAction(formData);
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending}>{config?.title || 'Memproses'}...</LoadingOverlay>
			<form
				onSubmit={
					action === 'deactivate'
						? handleSubmit(onSubmit)
						: (e) => {
								e.preventDefault();
								handleAction();
							}
				}
			>
				<div className='confirm-content space-y-4 p-4'>
					<p className='text-muted-foreground text-sm'>
						{config?.dialogMessage(data?.skpd?.nama || data?.skpdId || '')}
					</p>

					{action === 'deactivate' && (
						<div className='pt-2'>
							<FormTextField
								control={control}
								fieldName='tanggalBerakhir'
								label='Tanggal Berakhir'
								required
								type='date'
							/>
						</div>
					)}

					<p className='text-foreground text-sm font-bold'>Apakah Anda Yakin?</p>
				</div>
				<div className='confirm-actions mt-4 flex justify-end gap-3 border-t px-4 pt-4 pb-4'>
					<Button disabled={isPending} onClick={onClose} type='button' variant='destructive'>
						Kembali
					</Button>
					<Button disabled={isPending || !config} type='submit'>
						YA
					</Button>
				</div>
			</form>
		</>
	);
};
