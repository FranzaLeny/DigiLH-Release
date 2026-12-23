'use client';

import { useRouter } from 'next/navigation';
import { type Path, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { QUERY_KEYS as TAPD_QUERY_KEYS } from '@/features/perencanaan/tapd/constants';
import { useGetTapdList } from '@/features/perencanaan/tapd/hooks';
import { assignTapdToSkpd } from '@/features/perencanaan/tapd/service';
import { FormSelectField } from '@/shared/components/field/select';
import { TextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import {
	type InputAssignTapdSchema,
	type OutputAssignTapdSchema,
	RkaSkpdAssignTapdSchema
} from '../../schema';
import type { RkaSkpdDetail, RkaSkpdListItem } from '../../types';

type RkaSkpdAssignTapdFormProps = { data: RkaSkpdListItem | RkaSkpdDetail; onClose?: () => void };

export const RkaSkpdAssignTapdForm = ({ data, onClose }: RkaSkpdAssignTapdFormProps) => {
	const { invalidateQueries } = useReactQuery();
	const { back } = useRouter();

	const { data: tapdRes, isFetching: isFetchingTapd } = useGetTapdList({ limit: 100 });
	const tapdItems = (tapdRes?.items || []).map((item) => ({ label: item.nama, value: item.id }));

	const methods = useForm<InputAssignTapdSchema, unknown, OutputAssignTapdSchema>({
		resolver: zodResolver(RkaSkpdAssignTapdSchema),
		defaultValues: { tapdId: data.tapdId || '' }
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid }
	} = methods;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (formData: OutputAssignTapdSchema) => {
		await assignTapdToSkpd({ tapdId: formData.tapdId, rkaSkpdIds: data.id })
			.then(async () => {
				toast.success('Berhasil', { description: 'TAPD berhasil dipetakan ke SKPD' });
				await Promise.all([
					invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id }),
					invalidateQueries(TAPD_QUERY_KEYS.all, { removeQuery: formData.tapdId })
				]);
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof typeof formData)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as Path<InputAssignTapdSchema>, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id={`assign-tapd-${data.id}`} onSubmit={handleSubmit(onSubmit)}>
				<TextField label='SKPD' readOnly value={`[${data.kodeSkpd}] ${data.namaSkpd}`} />
				<FormSelectField
					control={control}
					fieldName='tapdId'
					isLoading={isFetchingTapd}
					items={tapdItems}
					label='Pilih TAPD'
					required
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={isSubmitting || !isValid} form={`assign-tapd-${data.id}`} type='submit'>
					Simpan Pemetaan
				</Button>
			</div>
		</>
	);
};
