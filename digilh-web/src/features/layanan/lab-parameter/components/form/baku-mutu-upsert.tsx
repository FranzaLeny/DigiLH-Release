'use client';

import { FlaskConicalIcon, TagIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_BAKU_MUTU_VALUES, JENIS_RUMUS_OPTIONS, QUERY_KEYS } from '../../constants';
import {
	type InputBakuMutuCreateSchema,
	type InputBakuMutuUpdateSchema,
	LabBakuMutuCreateSchema,
	LabBakuMutuUpdateSchema,
	type OutputBakuMutuCreateSchema,
	type OutputBakuMutuUpdateSchema
} from '../../schema';
import { createLabBakuMutu, getDefaultLabBakuMutuValues, updateLabBakuMutu } from '../../service';
import type { LabBakuMutuRow, LabParameterDetail } from '../../types';

export const BAKU_MUTU_FIELD_CONFIG = {
	linear: {
		label: 'Baku Mutu (Batas Maksimum)',
		placeholder: 'Contoh: 3 atau 10,5',
		description: 'Isi angka batas maksimum (mendukung titik atau koma desimal).'
	},
	do: {
		label: 'Baku Mutu (Batas Minimum DO)',
		placeholder: 'Contoh: 4.0 atau 4,0',
		description:
			'Isi angka batas minimum DO. Nilai saturasi standar menggunakan 7.5 (Kepmen LH 115/2003).'
	},
	range: {
		label: 'Baku Mutu (Rentang / Range)',
		placeholder: 'Contoh: 6.0 - 9.0 atau -',
		description: 'Isi rentang angka "X - Y" (min < max) atau "-" bila tidak ada batas numerik.'
	},
	none: {
		label: 'Baku Mutu (Kualitatif / Observasi)',
		placeholder: 'Contoh: Tidak berbau, Jernih, atau -',
		description: 'Isi teks standar kualitatif / observasi.'
	}
} as const;

type BakuMutuFormProps = {
	isEdit?: boolean;
	id?: string;
	parameter: LabParameterDetail;
	data?: Partial<LabBakuMutuRow>;
	onClose?: () => void;
};

export const BakuMutuUpsertForm = ({ isEdit, id, parameter, data, onClose }: BakuMutuFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? LabBakuMutuUpdateSchema : LabBakuMutuCreateSchema;
	const values =
		isEdit && data ? getDefaultLabBakuMutuValues(data) : INITIAL_DEFAULT_BAKU_MUTU_VALUES;

	const methods = useForm<
		InputBakuMutuCreateSchema | InputBakuMutuUpdateSchema,
		unknown,
		OutputBakuMutuCreateSchema | OutputBakuMutuUpdateSchema
	>({ resolver: zodResolver(schema), mode: 'onTouched', values });

	const {
		handleSubmit,
		control,
		setError,
		reset,
		trigger,
		getValues,
		formState: { isSubmitting, isValid, isDirty, submitCount }
	} = methods;

	const jenisRumus = useWatch({ control, name: 'jenisRumus' }) ?? 'linear';
	const fieldConfig = BAKU_MUTU_FIELD_CONFIG[jenisRumus];

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (payload: OutputBakuMutuCreateSchema | OutputBakuMutuUpdateSchema) => {
		const bakuMutu = payload.bakuMutu ? payload.bakuMutu.trim() : null;
		const sanitizedPayload = { ...payload, bakuMutu };

		const action =
			isEdit && id
				? updateLabBakuMutu(parameter.id, id, sanitizedPayload as OutputBakuMutuUpdateSchema)
				: createLabBakuMutu(parameter.id, sanitizedPayload as OutputBakuMutuCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: QUERY_KEYS.list() });
				toast.success('Berhasil', {
					description: `Standar baku mutu berhasil ${isEdit ? 'diubah' : 'ditambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(sanitizedPayload) as (keyof typeof sanitizedPayload)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan sistem' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formLabBakuMutu' onSubmit={handleSubmit(onSubmit)}>
				<ReadonlyField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					icon={FlaskConicalIcon}
					label='Parameter Pengujian'
					value={parameter.namaParameter}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					icon={TagIcon}
					label='Satuan Parameter'
					value={parameter.satuan}
				/>

				<FormTextField
					control={control}
					fieldName='nomorRegulasi'
					label='Regulasi Acuan'
					placeholder='Contoh: PP No. 22 Tahun 2021 Lampiran VI'
				/>

				<FormSelectField
					control={control}
					fieldName='jenisRumus'
					items={JENIS_RUMUS_OPTIONS}
					label='Jenis Rumus Evaluasi'
					onValueChange={() => {
						if (getValues('bakuMutu')?.trim() || submitCount > 0) {
							void trigger('bakuMutu');
						}
					}}
					required
				/>

				<FormTextField
					control={control}
					description={fieldConfig.description}
					fieldName='bakuMutu'
					label={fieldConfig.label}
					placeholder={fieldConfig.placeholder}
					required
				/>

				<FormTextareaField
					control={control}
					fieldName='keterangan'
					label='Catatan / Keterangan Baku Mutu'
					placeholder='Keterangan tambahan terkait ambang batas (opsional)'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formLabBakuMutu' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
