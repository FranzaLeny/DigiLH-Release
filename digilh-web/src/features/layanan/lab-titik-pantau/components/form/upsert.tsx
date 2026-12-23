'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Loading, LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type InputUpdateSchema,
	LabTitikPantauCreateSchema,
	LabTitikPantauUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema
} from '../../schema';
import { createLabTitikPantau, updateLabTitikPantau } from '../../service';
import type { LabTitikPantauCreateInput } from '../../types';

const MapPicker = dynamic(
	() => import('@/shared/components/map/map-picker').then((m) => m.MapPicker),
	{ ssr: false, loading: () => <Loading /> }
);

type LabTitikPantauFormProps = {
	isEdit?: boolean;
	id?: string;
	data?: Partial<LabTitikPantauCreateInput>;
	onClose?: () => void;
};

export const UpsertForm = ({ isEdit, id, data, onClose }: LabTitikPantauFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? LabTitikPantauUpdateSchema : LabTitikPantauCreateSchema;
	const values = isEdit && data ? data : INITIAL_DEFAULT_VALUES;

	const methods = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({
		resolver: zodResolver(schema),
		mode: 'onTouched',
		values: values as InputCreateSchema | InputUpdateSchema
	});

	const {
		handleSubmit,
		control,
		setError,
		setValue,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = methods;

	const latitude = useWatch({ control, name: 'latitude' });
	const longitude = useWatch({ control, name: 'longitude' });

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (payload: OutputCreateSchema | OutputUpdateSchema) => {
		const cleanPayload = {
			...payload,
			latitude: payload.latitude?.trim() ? payload.latitude.trim() : null,
			longitude: payload.longitude?.trim() ? payload.longitude.trim() : null
		};

		const action =
			isEdit && id
				? updateLabTitikPantau(id, cleanPayload as OutputUpdateSchema)
				: createLabTitikPantau(cleanPayload as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				toast.success('Berhasil', {
					description: `Data Titik Pantau berhasil ${isEdit ? 'diubah' : 'ditambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(cleanPayload) as (keyof typeof cleanPayload)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	const parsedLat = latitude != null && latitude !== '' ? Number(latitude) : NaN;
	const parsedLng = longitude != null && longitude !== '' ? Number(longitude) : NaN;
	const mapCoordinates = {
		lat: Number.isFinite(parsedLat) ? parsedLat : -8.3739,
		lng: Number.isFinite(parsedLng) ? parsedLng : 123.4184
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formLabTitikPantau' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					control={control}
					fieldName='nama'
					label='Nama Lokasi / Titik Pantau'
					placeholder='Contoh: Outlet IPAL RSUD Lewoleba, Sungai Waikomo Hilir'
					required
				/>

				<FormTextareaField
					control={control}
					fieldName='alamat'
					label='Alamat / Deskripsi Lokasi'
					placeholder='Detail patokan lokasi titik pengambilan sampel...'
					required
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='latitude'
					label='Latitude (Lintang)'
					placeholder='-8.3739'
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='longitude'
					label='Longitude (Bujur)'
					placeholder='123.4184'
				/>

				<div className='min-w-full space-y-2'>
					<span className='text-xs font-medium'>Pilih Koordinat pada Peta (Opsional)</span>
					<MapPicker
						className='h-64 w-full'
						onChange={({ lat, lng }) => {
							setValue('latitude', lat.toFixed(6), { shouldDirty: true, shouldValidate: true });
							setValue('longitude', lng.toFixed(6), { shouldDirty: true, shouldValidate: true });
						}}
						value={mapCoordinates}
					/>
				</div>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formLabTitikPantau' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
