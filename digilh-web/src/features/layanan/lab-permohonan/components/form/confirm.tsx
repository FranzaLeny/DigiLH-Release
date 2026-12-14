'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { FieldGroup } from '@/shared/components/ui/shadcn/field';
import { STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getResponseError } from '@/shared/lib/api-client';
import { formatCurrency } from '@/shared/utils/number';
import { formatNomorPermohonan, JENIS_PEMOHON_LABELS, PATHNAME, QUERY_KEYS } from '../../constants';
import { deleteLabPermohonan } from '../../service';
import type { LabPermohonanDetail } from '../../types';

export type Action = 'delete';

type ConfirmFormProps = {
	action: Action;
	defaultValues?: LabPermohonanDetail;
	canExecute?: boolean;
	isLoading?: boolean;
	onClose?: () => void;
};

export const ConfirmForm = ({
	defaultValues,
	canExecute = false,
	isLoading = false,
	onClose
}: ConfirmFormProps) => {
	const router = useRouter();
	const [isPending, setIsPending] = useState(false);
	const { invalidateQueries } = useReactQuery();

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const handleConfirm = async () => {
		if (!defaultValues?.id) return;

		setIsPending(true);
		try {
			await deleteLabPermohonan(defaultValues.id);
			await invalidateQueries(QUERY_KEYS.all);
			toast.success('Berhasil', { description: 'Permohonan uji laboratorium berhasil dihapus.' });
			handleClose();
		} catch (e) {
			const { description } = getResponseError(e);
			toast.error('Gagal', { description: description || 'Terjadi kesalahan sistem' });
		} finally {
			setIsPending(false);
		}
	};

	return (
		<div className='relative space-y-6'>
			<LoadingOverlay isLoading={isLoading || isPending} />

			<div className='bg-destructive/10 text-destructive border-destructive/20 rounded-lg border p-4 text-xs'>
				Apakah Anda yakin ingin menghapus data permohonan uji laboratorium ini? Tindakan ini tidak dapat
				dibatalkan.
			</div>

			<FieldGroup className='grid grid-cols-1 gap-4 md:grid-cols-2'>
				<ReadonlyField label='Nomor Permohonan' value={formatNomorPermohonan(defaultValues)} />
				<ReadonlyField
					label='Jenis Pemohon'
					value={
						defaultValues?.jenis
							? JENIS_PEMOHON_LABELS[defaultValues.jenis as keyof typeof JENIS_PEMOHON_LABELS] ||
								defaultValues.jenis
							: '-'
					}
				/>
				<ReadonlyField label='Nama Pemohon' value={defaultValues?.namaPemohon || '-'} />
				<ReadonlyField label='Kontak Pemohon' value={defaultValues?.kontakPemohon || '-'} />
				<ReadonlyField
					className='md:col-span-2'
					label='Lokasi Sampel'
					value={defaultValues?.namaLokasi || '-'}
				/>
				<ReadonlyField
					label='Total Retribusi'
					value={formatCurrency(Number(defaultValues?.totalBiaya ?? 0))}
				/>
				<ReadonlyField
					label='Status Permohonan'
					value={
						defaultValues?.status !== undefined
							? STATUS_LABEL[defaultValues.status] || defaultValues.status
							: '-'
					}
				/>
			</FieldGroup>

			<div className='flex justify-end gap-2'>
				<Button disabled={isLoading || isPending} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				{canExecute && (
					<Button
						disabled={isLoading || isPending}
						onClick={handleConfirm}
						type='button'
						variant='destructive'
					>
						Hapus Permohonan
					</Button>
				)}
			</div>
		</div>
	);
};

// Aliases
export const PermohonanConfirmForm = ConfirmForm;
