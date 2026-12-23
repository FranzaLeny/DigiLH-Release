'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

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
import { revalidateFaq } from '../../actions';
import { INITIAL_DEFAULT_VALUES, KATEGORI_FAQ_OPTIONS, QUERY_KEYS } from '../../constants';
import {
	FaqCreateSchema,
	FaqUpdateSchema,
	type InputCreateSchema,
	type InputUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema
} from '../../schema';
import { createFaq, updateFaq } from '../../service';
import type { FaqRow } from '../../types';
import { FaqAccordionPreview } from '../common/accordion-preview';

type UpsertFormProps = {
	isEdit?: boolean;
	id?: string;
	data?: Partial<FaqRow>;
	onClose?: () => void;
};

export const UpsertForm = ({ isEdit, id, data, onClose }: UpsertFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? FaqUpdateSchema : FaqCreateSchema;
	const defaultValues =
		isEdit && data ? { ...INITIAL_DEFAULT_VALUES, ...data } : INITIAL_DEFAULT_VALUES;

	const {
		handleSubmit,
		control,
		watch,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({ resolver: zodResolver(schema), mode: 'onTouched', defaultValues });

	const watchedValues = watch();

	const canSubmit = (isEdit ? isDirty : isValid) && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (payload: OutputCreateSchema | OutputUpdateSchema) => {
		const action =
			isEdit && id
				? updateFaq(id, payload as OutputUpdateSchema)
				: createFaq(payload as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				await revalidateFaq().catch(() => {});
				toast.success('Berhasil', {
					description: `FAQ berhasil ${isEdit ? 'diperbarui' : 'ditambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof typeof payload)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan saat menyimpan FAQ' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<div className='flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_360px]'>
				<form className='form-content' id='formFaq' onSubmit={handleSubmit(onSubmit)}>
					<FormTextField
						autoFocus
						control={control}
						fieldName='pertanyaan'
						label='Pertanyaan FAQ'
						placeholder='Contoh: Bagaimana tata cara pengaduan pencemaran lingkungan?'
						required
					/>
					<FormTextareaField
						control={control}
						fieldName='jawaban'
						label='Jawaban Pertanyaan'
						placeholder='Tuliskan uraian jawaban resmi dan solutif...'
						required
						rows={5}
					/>
					<FormSelectField
						className='@lg:min-w-3xs'
						control={control}
						fieldName='kategori'
						items={KATEGORI_FAQ_OPTIONS}
						label='Kategori FAQ'
						name='kategori'
					/>
					<FormNumberField
						className='@lg:min-w-3xs'
						control={control}
						fieldName='urutan'
						label='Nomor Urutan Tampilan'
						placeholder='0'
					/>
				</form>

				<div className='hidden flex-col gap-3 lg:flex'>
					<h4 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
						Pratinjau Accordion Landing Page
					</h4>
					<FaqAccordionPreview data={watchedValues as Partial<FaqRow>} />
				</div>
			</div>

			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formFaq' type='submit'>
					{isEdit ? 'Simpan Perubahan' : 'Tambah FAQ'}
				</Button>
			</div>
		</>
	);
};
