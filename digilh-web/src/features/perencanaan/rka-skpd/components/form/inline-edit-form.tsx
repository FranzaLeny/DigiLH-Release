'use client';

import { useRouter } from 'next/navigation';
import { type Path, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormNumberField } from '@/shared/components/field/number';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import { type InputUpdateSchema, type OutputUpdateSchema, RkaSkpdUpdateSchema } from '../../schema';
import { updateRkaSkpd } from '../../service';
import type { RkaSkpdDetail, RkaSkpdListItem } from '../../types';

type RkaSkpdInlineEditFormProps = { data: RkaSkpdListItem | RkaSkpdDetail; onClose?: () => void };

export const RkaSkpdInlineEditForm = ({ data, onClose }: RkaSkpdInlineEditFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const { back } = useRouter();

	const methods = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(RkaSkpdUpdateSchema),
		defaultValues: { batasanPagu: data.batasanPagu ?? 0 }
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = methods;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const canSubmit = isDirty && isValid && !isSubmitting;

	const onSubmit = async (formData: OutputUpdateSchema) => {
		await updateRkaSkpd(data.id, formData)
			.then(async () => {
				toast.success('Berhasil', { description: 'Data pagu belanja SKPD berhasil diperbarui' });
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof typeof formData)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as Path<InputUpdateSchema>, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id={`inline-edit-${data.id}`} onSubmit={handleSubmit(onSubmit)}>
				<FormNumberField control={control} fieldName='batasanPagu' label='Batasan Pagu SKPD' required />
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form={`inline-edit-${data.id}`} type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
