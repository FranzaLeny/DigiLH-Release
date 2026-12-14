'use client';

import {
	CalendarIcon,
	CheckCircle2Icon,
	ClockIcon,
	ShieldAlertIcon,
	XCircleIcon
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { STATUS, STATUS_LABEL } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors, getResponseError } from '@/shared/lib/api-client';
import { formatDate } from '@/shared/utils/date';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import { type InputVerificationSchema, PresensiVerificationSchema } from '../../schema';
import { deletePresensiFile, getVerificationLabel, verifyPresensiLog } from '../../service';
import type { PresensiLog } from '../../types';
import { LogMediaPreview } from '../common/log-media-preview';

type VerificationFormProps = { data: PresensiLog; onClose: () => void };

export const VerificationForm = ({ data, onClose }: VerificationFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);
	const [isApproveLoading, setIsApproveLoading] = useState(false);

	const {
		control,
		handleSubmit,
		setValue,
		setError,
		watch,
		formState: { isSubmitting }
	} = useForm<InputVerificationSchema>({
		resolver: zodResolver(PresensiVerificationSchema),
		defaultValues: { status: STATUS.APPROVED, alasanPenolakan: null }
	});

	const selectedStatus = watch('status');

	const onSubmit = async (formData: InputVerificationSchema) => {
		await verifyPresensiLog(data.id, {
			status: formData.status,
			alasanPenolakan: formData.status === STATUS.REJECTED ? formData.alasanPenolakan : null
		})
			.then(async () => {
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
				toast.success('Berhasil', {
					description: `Presensi berhasil ${STATUS_LABEL[formData.status]}.`
				});
				onClose();
			})
			.catch((e) => {
				const { description, fieldErrors } = getFieldErrors(e, ['status', 'alasanPenolakan']);
				toast.error('Gagal memverifikasi', { description });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as 'status' | 'alasanPenolakan', { message });
				});
			});
	};

	const handleApprove = async () => {
		setIsApproveLoading(true);
		try {
			await verifyPresensiLog(data.id, { status: STATUS.APPROVED, alasanPenolakan: null });
			if (data.fotoUrl) {
				await deletePresensiFile(data.fotoUrl).catch((err) => {
					console.error('Gagal menghapus file presensi:', err);
				});
			}
			await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
			toast.success('Berhasil', { description: 'Presensi berhasil Disetujui.' });
			setIsConfirmOpen(false);
			onClose();
		} catch (e) {
			const { description } = getResponseError(e);
			toast.error('Gagal memverifikasi', { description });
		} finally {
			setIsApproveLoading(false);
		}
	};

	return (
		<>
			<div className='form-content'>
				<LogMediaPreview data={data} />

				<ReadonlyField label='SKPD' value={data.pegawai?.namaSkpd} />
				<ReadonlyField label='Nama' value={data.pegawai?.nama} />
				<ReadonlyField label='NIP' value={data.pegawai?.nip} />
				<ReadonlyField
					className='@lg:min-w-[calc(1/3*100%-var(--spacing)*4)]'
					icon={CalendarIcon}
					label='Tanggal Presensi'
					value={data.tanggal ? formatDate(new Date(data.tanggal), 'EEEE, d MMMM yyyy') : '-'}
				/>

				<ReadonlyField
					className='@lg:min-w-[calc(1/5*100%-var(--spacing)*4)]'
					icon={ClockIcon}
					label='Masuk'
					value={formatDate(data.waktu, 'HH:mm:ss')}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(1/5*100%-var(--spacing)*4)]'
					icon={ClockIcon}
					label='Jenis'
					value={data.tipe}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(1/5*100%-var(--spacing)*4)]'
					icon={ClockIcon}
					label='Status'
					value={getVerificationLabel(data.status)}
				/>
			</div>

			<div className='relative mt-6'>
				<LoadingOverlay isLoading={isSubmitting || isApproveLoading}>
					Memproses Verifikasi...
				</LoadingOverlay>
				<form className='bg-muted/30 space-y-4 rounded-lg border p-4' onSubmit={handleSubmit(onSubmit)}>
					<div className='mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase'>
						<ShieldAlertIcon className='size-4 text-amber-500' />
						Aksi Verifikasi Admin
					</div>

					{selectedStatus === STATUS.REJECTED && (
						<FormTextareaField
							control={control}
							fieldName='alasanPenolakan'
							label='Alasan Penolakan'
							placeholder='Tuliskan alasan penolakan presensi di sini...'
							required
						/>
					)}

					<div className='flex items-center gap-3 pt-2'>
						<Button
							className='flex-1 bg-emerald-600 text-xs font-semibold hover:bg-emerald-700'
							disabled={isSubmitting || isApproveLoading}
							onClick={() => setIsConfirmOpen(true)}
							type='button'
						>
							<CheckCircle2Icon className='mr-1.5 size-4' />
							Setujui Presensi
						</Button>
						<Button
							className='flex-1 text-xs font-semibold'
							disabled={isSubmitting || isApproveLoading}
							onClick={() => {
								if (selectedStatus !== STATUS.REJECTED) {
									setValue('status', STATUS.REJECTED);
								}
							}}
							type={selectedStatus === STATUS.REJECTED ? 'submit' : 'button'}
							variant='destructive'
						>
							<XCircleIcon className='mr-1.5 size-4' />
							{selectedStatus === STATUS.REJECTED ? 'Kirim Penolakan' : 'Tolak Presensi'}
						</Button>
					</div>
				</form>
			</div>

			<Dialog onOpenChange={setIsConfirmOpen} open={isConfirmOpen}>
				<DialogContent className='sm:max-w-md'>
					<DialogHeader>
						<DialogTitle>Konfirmasi Verifikasi</DialogTitle>
						<DialogDescription>
							Apakah Anda yakin ingin menyetujui presensi ini? Tindakan ini akan menghapus foto presensi
							terkait secara permanen dari sistem.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter className='mt-4 flex justify-end gap-2'>
						<Button disabled={isApproveLoading} onClick={() => setIsConfirmOpen(false)} variant='outline'>
							Batal
						</Button>
						<Button
							className='bg-emerald-600 hover:bg-emerald-700'
							disabled={isApproveLoading}
							onClick={handleApprove}
						>
							{isApproveLoading ? 'Memproses...' : 'Setuju'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<div className='form-actions mt-6 flex justify-end border-t pt-4'>
				<Button className='text-xs font-medium' onClick={onClose} type='button' variant='outline'>
					Kembali
				</Button>
			</div>
		</>
	);
};
