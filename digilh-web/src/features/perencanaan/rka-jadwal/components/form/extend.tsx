'use client';

import { CalendarClockIcon, ClockIcon, TypeIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormDateTimeField } from '@/shared/components/field/date-time';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { formatFullDateTime } from '@/shared/utils/date';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import {
	type InputExtendSchema,
	type OutputExtendSchema,
	RkaJadwalExtendSchema
} from '../../schema';
import { updateRkaJadwal } from '../../service';
import type { RkaJadwal } from '../../types';

type RkaJadwalExtendFormProps = { data: RkaJadwal; onClose?: () => void };

export const RkaJadwalExtendForm = ({ data, onClose }: RkaJadwalExtendFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const methods = useForm<InputExtendSchema, unknown, OutputExtendSchema>({
		resolver: zodResolver(RkaJadwalExtendSchema),
		mode: 'onTouched',
		defaultValues: { waktuSelesai: data.waktuSelesai }
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = methods;

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (formData: OutputExtendSchema) => {
		if (new Date(formData.waktuSelesai) <= new Date(data.waktuMulai)) {
			setError('waktuSelesai', { message: 'Waktu selesai harus setelah waktu mulai' });
			return;
		}

		await updateRkaJadwal(data.id, { waktuSelesai: formData.waktuSelesai })
			.then(() => {
				resetFormEmpty(reset);
				invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id });
				toast.success('Berhasil', { description: 'Data jadwal selesai RKA berhasil diperbarui' });
				handleClose();
			})
			.catch((e) => {
				const { description, fieldErrors } = getFieldErrors(e, ['waktuSelesai']);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof InputExtendSchema, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formRkaJadwalExtend' onSubmit={handleSubmit(onSubmit)}>
				<ReadonlyField icon={TypeIcon} label='Nama Sub Tahap' value={data.namaSubTahap} />
				<ReadonlyField
					format={formatFullDateTime}
					icon={ClockIcon}
					label='Waktu Mulai'
					value={data.waktuMulai}
				/>
				<ReadonlyField
					format={formatFullDateTime}
					icon={CalendarClockIcon}
					label='Waktu Selesai (Sebelumnya)'
					value={data.waktuSelesai}
				/>
				<FormDateTimeField
					control={control}
					fieldName='waktuSelesai'
					label='Waktu Selesai Baru'
					required
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formRkaJadwalExtend' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
