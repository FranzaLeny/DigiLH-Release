'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTahapanField } from '@/features/perencanaan/tahapan/components/common/field-tahapan';
import type { TahapanListItem } from '@/features/perencanaan/tahapan/types';
import { FormBooleanField } from '@/shared/components/field/boolean';
import { FormDateTimeField } from '@/shared/components/field/date-time';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type InputUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema,
	RkaJadwalCreateSchema,
	RkaJadwalUpdateSchema
} from '../../schema';
import { createRkaJadwal, getDefaultRkaJadwalValues, updateRkaJadwal } from '../../service';
import type { RkaJadwal } from '../../types';

type RkaJadwalFormProps = { data?: Partial<RkaJadwal>; onClose?: () => void };

export const RkaJadwalForm = ({ data, onClose }: RkaJadwalFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const isEdit = !!data?.id;

	const methods = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({
		resolver: zodResolver(isEdit ? RkaJadwalUpdateSchema : RkaJadwalCreateSchema),
		mode: 'onTouched',
		defaultValues: getDefaultRkaJadwalValues(data)
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		setValue,
		formState: { isSubmitting, isValid, isDirty }
	} = methods;

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (formData: OutputCreateSchema | OutputUpdateSchema) => {
		const action = data?.id
			? updateRkaJadwal(data.id, formData)
			: createRkaJadwal(formData as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
				toast.success('Berhasil', {
					description: `Data jadwal RKA berhasil di${isEdit ? 'perbarui' : 'tambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof typeof formData)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof (InputCreateSchema & InputUpdateSchema), { message, type: 'value' });
				});
			});
	};
	const handleTahapChange = (value: TahapanListItem | null) => {
		setValue('namaTahap', value?.namaTahap || null, { shouldValidate: true });
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formRkaJadwal' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField control={control} fieldName='namaSubTahap' label='Nama Jadwal' required />
				<FormTahunField control={control} fieldName='tahun' label='Tahun' required />

				<FormTahapanField
					control={control}
					fieldName='tahapId'
					label='Tahapan'
					onValueChange={handleTahapChange}
					required
				/>
				<FormDateTimeField control={control} fieldName='waktuMulai' label='Waktu Mulai' required />
				<FormDateTimeField control={control} fieldName='waktuSelesai' label='Waktu Selesai' required />
				<FormBooleanField
					className='@lg:min-w-3xs'
					control={control}
					description='Aktifkan jika ini adalah jadwal perubahan'
					fieldName='isPerubahan'
					label='Tipe Perubahan?'
					required
					type='number'
				/>
				<FormBooleanField
					className='@lg:min-w-3xs'
					control={control}
					description='Input nomor/urutan pergeseran khusus'
					fieldName='geserKhusus'
					label='Geser Khusus'
					required
					type='number'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formRkaJadwal' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
