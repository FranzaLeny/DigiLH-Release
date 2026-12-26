'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import type { AuthUser } from '@/features/sistem/auth/types';
import { FormRadioGroupField } from '@/shared/components/field/radio-group';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS, SKPD_JENIS_ITEMS } from '../../constants';
import { type InputCreateSchema, type OutputCreateSchema, SkpdCreateSchema } from '../../schema';
import { createSkpd } from '../../service';
import { FormSkpdField } from '../common/field-skpd';

type CreateFormProps = { onClose?: () => void; user?: AuthUser };
const queryKey = QUERY_KEYS.all;

export const CreateForm = ({ onClose }: CreateFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		setValue,
		reset,
		watch,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(SkpdCreateSchema),
		mode: 'onTouched',
		defaultValues: INITIAL_DEFAULT_VALUES
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		const { jenisSkpd, skpdId, ...rest } = data;
		const isSkpd = jenisSkpd === 'SKPD' ? 1 : 0;
		const isSubUnit = jenisSkpd === 'SUB-UNIT' ? 1 : 0;
		await createSkpd({ ...rest, isSkpd, isSubUnit, skpdId: isSkpd ? null : skpdId })
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(queryKey);
				toast.success('Berhasil', { description: 'Data berhasil ditambahkan' });
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof OutputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah data skpd'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};
	const jenisSkpd = watch('jenisSkpd');
	const prevJenisSkpdRef = useRef(jenisSkpd);
	useEffect(() => {
		if (prevJenisSkpdRef.current === jenisSkpd) return;
		prevJenisSkpdRef.current = jenisSkpd;
		setValue('skpdId', null, { shouldValidate: true, shouldDirty: true });
	}, [jenisSkpd, setValue]);

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateSkpd' onSubmit={handleSubmit(onSubmit)}>
				<FormRadioGroupField
					control={control}
					fieldName='jenisSkpd'
					items={[...SKPD_JENIS_ITEMS]}
					label='Jenis Skpd'
					name='jenisSkpd'
					required
				/>
				<FormTextField
					autoFocus
					control={control}
					fieldName='nama'
					label='Nama'
					name='nama_skpd'
					required
				/>

				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='singkatan'
					label='Singkatan'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='kode'
					label='Kode SKPD'
					name='kode_skpd'
					required
				/>
				<FormSkpdField
					control={control}
					disabled={jenisSkpd === 'SKPD'}
					fieldName='skpdId'
					label='SKPD Induk'
					params={
						jenisSkpd === 'SUB-UNIT'
							? { status: STATUS.ACTIVE, isSubUnit: 0 }
							: { status: STATUS.ACTIVE, isSkpd: 1 }
					}
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreateSkpd' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
