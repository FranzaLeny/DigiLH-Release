'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import { type KeteranganFormInput, KeteranganFormSchema } from '../../schema';
import { createRkaSubGiatRinciKet, updateRkaSubGiatRinciKet } from '../../service';
import type { RkaSubGiatRinciKetRow } from '../../types';

type KeteranganDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	rkaSubGiatId: string;
	initialData?: RkaSubGiatRinciKetRow | null;
	onSuccess?: (row: RkaSubGiatRinciKetRow) => void;
};

export const KeteranganDialog = ({
	open,
	onOpenChange,
	rkaSubGiatId,
	initialData,
	onSuccess
}: KeteranganDialogProps) => {
	const { invalidateQueries } = useReactQuery();
	const isEdit = Boolean(initialData);

	const {
		control,
		handleSubmit,
		reset,
		setError,
		formState: { isSubmitting }
	} = useForm<KeteranganFormInput>({
		resolver: zodResolver(KeteranganFormSchema),
		defaultValues: { nama: '' }
	});

	useEffect(() => {
		if (open) {
			reset({ nama: initialData?.nama || '' });
		}
	}, [open, initialData, reset]);

	const onSubmit = async (values: KeteranganFormInput) => {
		try {
			const res =
				isEdit && initialData
					? await updateRkaSubGiatRinciKet(initialData.id, { nama: values.nama.trim() })
					: await createRkaSubGiatRinciKet({ rkaSubGiatId, nama: values.nama.trim() });

			await invalidateQueries(QUERY_KEYS.keteranganAll);
			toast.success(isEdit ? 'Keterangan diperbarui' : 'Keterangan ditambahkan', {
				description: `Keterangan "${res.nama}" berhasil ${isEdit ? 'diperbarui' : 'disimpan'}.`
			});
			onSuccess?.(res);
			onOpenChange(false);
		} catch (e) {
			const keys = Object.keys(values) as (keyof KeteranganFormInput)[];
			const { description, fieldErrors } = getFieldErrors(e, keys);
			toast.error('Gagal menyimpan keterangan', {
				description: description || 'Terjadi kesalahan sistem'
			});
			fieldErrors.forEach(({ key, message }) => setError(key, { message, type: 'value' }));
		}
	};

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className='sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>{isEdit ? 'Ubah Keterangan Rincian' : 'Tambah Keterangan Rincian'}</DialogTitle>
					<DialogDescription>
						Keterangan dipakai untuk mengelompokkan detail komponen di dalam kelompok belanja.
					</DialogDescription>
				</DialogHeader>
				<form className='relative space-y-4' onSubmit={handleSubmit(onSubmit)}>
					{isSubmitting && <LoadingOverlay />}
					<FormTextField
						control={control}
						fieldName='nama'
						label='Uraian Keterangan'
						placeholder='Masukkan uraian keterangan...'
						required
					/>
					<DialogFooter>
						<Button onClick={() => onOpenChange(false)} type='button' variant='outline'>
							Batal
						</Button>
						<Button disabled={isSubmitting} type='submit'>
							{isEdit ? 'Simpan Perubahan' : 'Simpan'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
