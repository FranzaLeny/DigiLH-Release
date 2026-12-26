'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormRadioGroupField } from '@/shared/components/field/radio-group';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS, SKPD_JENIS_ITEMS } from '../../constants';
import { type InputUpdateSchema, type OutputUpdateSchema, SkpdUpdateSchema } from '../../schema';
import { updateSkpd } from '../../service';
import type { Skpd } from '../../types';
import { FormSkpdField } from '../common/field-skpd';

const queryKey = QUERY_KEYS.all;

type EditFormProps = { onClose?: () => void; data: Skpd };
export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		setValue,
		watch,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(SkpdUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			...data,
			jenisSkpd: data.isSkpd ? 'SKPD' : data.isSubUnit ? 'SUB-UNIT' : 'SUB-SKPD'
		}
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (input: OutputUpdateSchema) => {
		const { jenisSkpd, skpdId, ...rest } = input;
		const isSkpd = jenisSkpd === 'SKPD' ? 1 : 0;
		const isSubUnit = jenisSkpd === 'SUB-UNIT' ? 1 : 0;
		const hasSkpd = !isSkpd && data.id !== skpdId;
		await updateSkpd(data.id, { ...rest, isSkpd, isSubUnit, skpdId: hasSkpd ? skpdId : null })
			.then(async () => {
				await invalidateQueries(queryKey, { removeQuery: data.id });
				toast.success('Data berhasil diubah');
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(input) as (keyof InputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data skpd'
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
			<form className='form-content' id='formEditSkpd' onSubmit={handleSubmit(onSubmit)}>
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
					disabledItem={(v) => v.status !== STATUS.ACTIVE}
					fieldName='skpdId'
					filter={(v) => v.id !== data.id}
					label='SKPD Induk'
					params={jenisSkpd === 'SUB-UNIT' ? { isSubUnit: 0 } : { isSkpd: 1 }}
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formEditSkpd' type='submit'>
					Simpan Perubahan
				</Button>
			</div>
		</>
	);
};
