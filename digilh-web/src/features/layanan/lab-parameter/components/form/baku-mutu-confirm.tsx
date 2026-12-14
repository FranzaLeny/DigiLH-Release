'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { QUERY_KEYS, TITLES } from '../../constants';
import { activateLabBakuMutu, deactivateLabBakuMutu, deleteLabBakuMutu } from '../../service';
import type { LabBakuMutuRow, LabParameterDetail } from '../../types';
import type { Action } from './confirm';

type ActionConfigs = {
	[k in Action]: {
		title: string;
		dialogMessage: (regulasi: string, namaParam: string) => string;
		successMessage: string;
		errorMessage: string;
		buttonLabel: string;
		variant?: 'destructive' | 'default';
	};
};

const actionConfigs: ActionConfigs = {
	delete: {
		title: TITLES.deleteBakuMutu,
		dialogMessage: (regulasi, namaParam) =>
			`Standar baku mutu ${regulasi} pada parameter ${namaParam} akan dihapus secara permanen.`,
		successMessage: 'Standar baku mutu berhasil dihapus',
		errorMessage: 'Terjadi kesalahan saat menghapus standar baku mutu',
		buttonLabel: 'Hapus',
		variant: 'destructive'
	},
	activate: {
		title: TITLES.activateBakuMutu,
		dialogMessage: (regulasi, namaParam) =>
			`Standar baku mutu ${regulasi} pada parameter ${namaParam} akan diaktifkan.`,
		successMessage: 'Standar baku mutu berhasil diaktifkan',
		errorMessage: 'Terjadi kesalahan saat mengaktifkan standar baku mutu',
		buttonLabel: 'Aktifkan',
		variant: 'default'
	},
	deactivate: {
		title: TITLES.deactivateBakuMutu,
		dialogMessage: (regulasi, namaParam) =>
			`Standar baku mutu ${regulasi} pada parameter ${namaParam} akan dinonaktifkan.`,
		successMessage: 'Standar baku mutu berhasil dinonaktifkan',
		errorMessage: 'Terjadi kesalahan saat menonaktifkan standar baku mutu',
		buttonLabel: 'Nonaktifkan',
		variant: 'destructive'
	}
};

const SERVICES: Record<Action, (parameterId: string, bakuMutuId: string) => Promise<unknown>> = {
	delete: deleteLabBakuMutu,
	activate: activateLabBakuMutu,
	deactivate: deactivateLabBakuMutu
};

export const BakuMutuConfirmForm = ({
	parameter,
	data,
	action,
	onClose
}: {
	parameter: LabParameterDetail;
	data: LabBakuMutuRow;
	action: Action;
	onClose?: () => void;
}) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();

	const handleClose = () => (onClose ? onClose() : back());

	const config = actionConfigs[action];
	const regulasiLabel = data.nomorRegulasi || 'tanpa regulasi';

	const handleAction = () => {
		startTransition(async () => {
			const serviceFn = SERVICES[action];
			if (typeof serviceFn !== 'function') {
				toast.error('Gagal', {
					description: config?.errorMessage || 'Terjadi kesalahan saat memproses data'
				});
				return handleClose();
			}

			await serviceFn(parameter.id, data.id)
				.then(async () => {
					await invalidateQueries(QUERY_KEYS.all, { removeQuery: QUERY_KEYS.list() });
					toast.success('Berhasil', {
						description: config?.successMessage || 'Aksi berhasil dilakukan'
					});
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
				<p>{config?.dialogMessage(regulasiLabel, parameter.namaParameter)}</p>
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
