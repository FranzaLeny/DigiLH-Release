'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { CheckboxField } from '@/shared/components/field/checkbox';
import { FormNumberField } from '@/shared/components/field/number';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import {
	INITIAL_DEFAULT_BAKU_MUTU_VALUES,
	INITIAL_DEFAULT_METODE_VALUES,
	INITIAL_DEFAULT_VALUES,
	JENIS_RUMUS_OPTIONS,
	KELOMPOK_PARAMETER_OPTIONS,
	QUERY_KEYS
} from '../../constants';
import {
	type InputCreateSchema,
	type InputUpdateSchema,
	LabParameterCreateSchema,
	LabParameterUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema
} from '../../schema';
import { createLabParameter, updateLabParameter } from '../../service';
import type { LabParameterCreateInput } from '../../types';
import { BAKU_MUTU_FIELD_CONFIG } from './baku-mutu-upsert';

type LabParameterFormProps = {
	isEdit?: boolean;
	id?: string;
	data?: Partial<LabParameterCreateInput>;
	onClose?: () => void;
};

export const UpsertForm = ({ isEdit, id, data, onClose }: LabParameterFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [useMetode, setUseMetode] = useState(false);
	const [useBakuMutu, setUseBakuMutu] = useState(false);

	const schema = isEdit ? LabParameterUpdateSchema : LabParameterCreateSchema;
	const values = isEdit && data ? data : INITIAL_DEFAULT_VALUES;

	const methods = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({ resolver: zodResolver(schema), mode: 'onTouched', values });

	const {
		handleSubmit,
		control,
		setError,
		setValue,
		unregister,
		trigger,
		getValues,
		reset,
		formState: { isSubmitting, isValid, isDirty, submitCount }
	} = methods;

	const jenisRumus = useWatch({ control, name: 'bakuMutu.jenisRumus' }) ?? 'linear';
	const bakuMutuConfig = BAKU_MUTU_FIELD_CONFIG[jenisRumus];

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const handleToggleMetode = (checked: boolean) => {
		setUseMetode(checked);
		if (checked) {
			setValue('metode', INITIAL_DEFAULT_METODE_VALUES, { shouldValidate: true, shouldDirty: true });
		} else {
			unregister('metode');
			void trigger();
		}
	};

	const handleToggleBakuMutu = (checked: boolean) => {
		setUseBakuMutu(checked);
		if (checked) {
			setValue('bakuMutu', INITIAL_DEFAULT_BAKU_MUTU_VALUES, {
				shouldValidate: true,
				shouldDirty: true
			});
		} else {
			unregister('bakuMutu');
			void trigger();
		}
	};

	const onSubmit = async (payload: OutputCreateSchema | OutputUpdateSchema) => {
		const createPayload = payload as OutputCreateSchema;
		const finalCreatePayload: OutputCreateSchema = {
			namaParameter: createPayload.namaParameter,
			kelompok: createPayload.kelompok,
			satuan: createPayload.satuan,
			...(createPayload.urutan !== undefined ? { urutan: createPayload.urutan } : {}),
			...(useMetode && createPayload.metode ? { metode: createPayload.metode } : {}),
			...(useBakuMutu && createPayload.bakuMutu
				? {
						bakuMutu: {
							...createPayload.bakuMutu,
							bakuMutu: createPayload.bakuMutu.bakuMutu ? createPayload.bakuMutu.bakuMutu.trim() : null
						}
					}
				: {})
		};

		const action =
			isEdit && id
				? updateLabParameter(id, payload as OutputUpdateSchema)
				: createLabParameter(finalCreatePayload);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				toast.success('Berhasil', {
					description: `Data Parameter Pengujian berhasil ${isEdit ? 'diubah' : 'ditambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof typeof payload)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formLabParameter' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					className='@lg:min-w-2xs'
					control={control}
					fieldName='namaParameter'
					label='Nama Parameter'
					placeholder='Contoh: Biochemical Oxygen Demand (BOD5)'
					required
				/>
				<FormSelectField
					className='@lg:min-w-2xs'
					control={control}
					fieldName='kelompok'
					items={KELOMPOK_PARAMETER_OPTIONS}
					label='Kelompok Parameter'
					required
				/>
				<FormTextField
					className='@lg:min-w-2xs'
					control={control}
					fieldName='satuan'
					label='Satuan Default'
					placeholder='Contoh: mg/L, µS/cm, MPN/100mL'
					required
				/>
				<FormNumberField
					className='@lg:min-w-2xs'
					control={control}
					fieldName='urutan'
					label='Urutan Tampilan'
					placeholder='0'
				/>

				{!isEdit && (
					<>
						<div className='min-w-full space-y-3 rounded-lg border p-3'>
							<CheckboxField
								checked={useMetode}
								description='Opsional: langsung daftarkan metode analisis & tarif retribusi awal bersama parameter ini.'
								label='Sertakan Metode Analisis Dasar'
								onCheckedChange={handleToggleMetode}
							/>
							{useMetode && (
								<div className='form-content pt-2'>
									<FormTextField
										control={control}
										fieldName='metode.namaMetode'
										label='Nama Metode Analisis'
										placeholder='Contoh: Titrimetri Winkler / Spektrofotometri'
										required
									/>
									<FormTextField
										className='max-w-2xs'
										control={control}
										fieldName='metode.biaya'
										label='Biaya / Tarif Retribusi (Rp)'
										placeholder='Contoh: 50000'
										required
										type='number'
									/>
									<FormTextField
										control={control}
										fieldName='metode.dasarHukumBiaya'
										label='Dasar Hukum Biaya'
										placeholder='Contoh: Perda No. 1 Tahun 2024 (Opsional)'
									/>
									{/* <FormTextField
										control={control}
										fieldName='metode.instruksiKerjaDokumenId'
										label='ID Dokumen Instruksi Kerja (IK)'
										placeholder='Opsional: UUID dokumen SOP/IK'
									/> */}
									<FormTextareaField
										control={control}
										fieldName='metode.keterangan'
										label='Keterangan Metode'
										placeholder='Keterangan tambahan terkait metode analisis...'
									/>
								</div>
							)}
						</div>

						<div className='max-w-full space-y-3 rounded-lg border p-3'>
							<CheckboxField
								checked={useBakuMutu}
								description='Opsional: langsung daftarkan standar baku mutu acuan awal bersama parameter ini.'
								label='Sertakan Standar Baku Mutu Dasar'
								onCheckedChange={handleToggleBakuMutu}
							/>
							{useBakuMutu && (
								<div className='form-content pt-2'>
									<FormTextField
										control={control}
										fieldName='bakuMutu.nomorRegulasi'
										label='Regulasi Acuan'
										placeholder='Contoh: PP No. 22 Tahun 2021 Lampiran VI'
									/>
									<FormSelectField
										className='max-w-2xs'
										control={control}
										fieldName='bakuMutu.jenisRumus'
										items={JENIS_RUMUS_OPTIONS}
										label='Jenis Rumus Evaluasi'
										onValueChange={() => {
											if (getValues('bakuMutu.bakuMutu')?.trim() || submitCount > 0) {
												void trigger('bakuMutu.bakuMutu');
											}
										}}
										required
									/>
									<FormTextField
										className='max-w-2xs'
										control={control}
										description={bakuMutuConfig.description}
										fieldName='bakuMutu.bakuMutu'
										label={bakuMutuConfig.label}
										placeholder={bakuMutuConfig.placeholder}
										required
									/>
									<FormTextareaField
										control={control}
										fieldName='bakuMutu.keterangan'
										label='Catatan / Keterangan Baku Mutu'
										placeholder='Keterangan tambahan terkait ambang batas (opsional)'
									/>
								</div>
							)}
						</div>
					</>
				)}
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formLabParameter' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
