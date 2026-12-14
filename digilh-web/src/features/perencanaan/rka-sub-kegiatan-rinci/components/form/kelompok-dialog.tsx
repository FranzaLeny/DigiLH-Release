'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormSelectField } from '@/shared/components/field/select';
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
import { JENIS_KELOMPOK_OPTIONS, QUERY_KEYS } from '../../constants';
import { type KelompokFormInput, KelompokFormSchema } from '../../schema';
import { createRkaSubGiatRinciKel, updateRkaSubGiatRinciKel } from '../../service';
import type { RkaSubGiatRinciKelRow } from '../../types';

type KelompokDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	rkaSubGiatId: string;
	initialData?: RkaSubGiatRinciKelRow | null;
	onSuccess?: (row: RkaSubGiatRinciKelRow) => void;
};

export const KelompokDialog = ({
	open,
	onOpenChange,
	rkaSubGiatId,
	initialData,
	onSuccess
}: KelompokDialogProps) => {
	const { invalidateQueries } = useReactQuery();
	const isEdit = Boolean(initialData);

	const {
		control,
		handleSubmit,
		reset,
		watch,
		setError,
		formState: { isSubmitting }
	} = useForm<KelompokFormInput>({
		resolver: zodResolver(KelompokFormSchema),
		defaultValues: { nama: '', isPaket: '0', namaJenisBarjas: '', namaMetodeBarjas: '' }
	});

	const isPaketVal = watch('isPaket');

	useEffect(() => {
		if (open) {
			reset({
				nama: initialData?.nama || '',
				isPaket: initialData ? String(initialData.isPaket) : '0',
				namaJenisBarjas: initialData?.namaJenisBarjas || '',
				namaMetodeBarjas: initialData?.namaMetodeBarjas || ''
			});
		}
	}, [open, initialData, reset]);

	const onSubmit = async (values: KelompokFormInput) => {
		const isPaketNum = Number(values.isPaket) === 1 ? 1 : 0;
		const payload = {
			nama: values.nama.trim(),
			isPaket: isPaketNum,
			namaJenisBarjas:
				isPaketNum === 1 && values.namaJenisBarjas ? values.namaJenisBarjas.trim() : null,
			namaMetodeBarjas:
				isPaketNum === 1 && values.namaMetodeBarjas ? values.namaMetodeBarjas.trim() : null
		};

		try {
			const res =
				isEdit && initialData
					? await updateRkaSubGiatRinciKel(initialData.id, payload)
					: await createRkaSubGiatRinciKel({ rkaSubGiatId, ...payload });

			await invalidateQueries(QUERY_KEYS.kelompokAll);
			toast.success(isEdit ? 'Kelompok diperbarui' : 'Kelompok ditambahkan', {
				description: `Kelompok "${res.nama}" berhasil ${isEdit ? 'diperbarui' : 'disimpan'}.`
			});
			onSuccess?.(res);
			onOpenChange(false);
		} catch (e) {
			const keys = Object.keys(values) as (keyof KelompokFormInput)[];
			const { description, fieldErrors } = getFieldErrors(e, keys);
			toast.error('Gagal menyimpan kelompok', {
				description: description || 'Terjadi kesalahan sistem'
			});
			fieldErrors.forEach(({ key, message }) => setError(key, { message, type: 'value' }));
		}
	};

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className='sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>
						{isEdit ? 'Ubah Kelompok / Paket Belanja' : 'Tambah Kelompok / Paket Belanja'}
					</DialogTitle>
					<DialogDescription>
						Kelompok digunakan untuk mengelompokkan item rincian belanja dalam sub kegiatan.
					</DialogDescription>
				</DialogHeader>
				<form className='relative space-y-4' onSubmit={handleSubmit(onSubmit)}>
					{isSubmitting && <LoadingOverlay />}
					<FormSelectField
						control={control}
						fieldName='isPaket'
						items={[...JENIS_KELOMPOK_OPTIONS]}
						label='Jenis Pengelompokan'
						required
					/>
					<FormTextField
						control={control}
						fieldName='nama'
						label='Nama Kelompok / Paket Pekerjaan'
						placeholder='Masukkan uraian kelompok atau paket...'
						required
					/>
					{isPaketVal === '1' && (
						<>
							<FormTextField
								control={control}
								fieldName='namaJenisBarjas'
								label='Jenis Pengadaan (Opsional)'
								placeholder='Contoh: Barang / Jasa Lainnya'
							/>
							<FormTextField
								control={control}
								fieldName='namaMetodeBarjas'
								label='Metode Pemilihan (Opsional)'
								placeholder='Contoh: Pengadaan Langsung / E-Purchasing'
							/>
						</>
					)}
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
