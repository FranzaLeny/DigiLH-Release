'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FileField } from '@/shared/components/field/file';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { formatPlainDate } from '@/shared/utils/date';
import { resetFormEmpty } from '@/shared/utils/form';
import { extractKeyFromPresignedUrl } from '@/shared/utils/storage';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import { type InputHariLiburUpsertSchema, PresensiHariLiburUpsertSchema } from '../../schema';
import {
	createPresensiHariLibur,
	deletePresensiFile,
	getPresignedUrl,
	updatePresensiHariLibur,
	uploadPresensiFile
} from '../../service';
import type { PresensiHariLiburDetail, PresignedAbsenUrlInput } from '../../types';
import { CalendarMultiple } from './calendar-multiple';

type HariLiburFormProps = {
	initialData?: PresensiHariLiburDetail | null;
	onClose?: () => void;
	userId: string;
};

const tipeOptions = [
	{ value: 'libur_nasional', label: 'Libur Nasional' },
	{ value: 'cuti_bersama', label: 'Cuti Bersama' }
];

export const HariLiburForm = ({ initialData, onClose, userId }: HariLiburFormProps) => {
	const { back } = useRouter();
	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};
	const { invalidateQueries } = useReactQuery();
	const [selectedFile, setSelectedFile] = useState<File | null>(null);

	const {
		control,
		handleSubmit,
		setError,
		setValue,
		reset,
		formState: { isSubmitting }
	} = useForm<InputHariLiburUpsertSchema>({
		resolver: zodResolver(PresensiHariLiburUpsertSchema),
		defaultValues: {
			tanggal: initialData?.tanggal || [],
			nama: initialData?.nama || '',
			tipe: initialData?.tipe || 'libur_nasional',
			keterangan: initialData?.keterangan ?? null,
			dokumenUrl: initialData?.dokumenUrl ?? null
		}
	});

	const dokumenUrl = useWatch({ control, name: 'dokumenUrl' });

	const onSubmit = async (formData: InputHariLiburUpsertSchema) => {
		const payload = { ...formData, tipe: formData.tipe as 'libur_nasional' | 'cuti_bersama' };
		let uploadedFileKey: string | null = null;

		if (selectedFile) {
			try {
				const contentType = selectedFile.type as PresignedAbsenUrlInput['contentType'];
				const tanggalUpload = formData.tanggal?.[0] || formatPlainDate(new Date());

				const uploadUrl = await getPresignedUrl({
					contentType: contentType,
					type: 'libur',
					tanggal: tanggalUpload,
					userId: userId
				});

				if (!uploadUrl) {
					throw new Error('Gagal mendapatkan URL upload');
				}

				const fileUrl = extractKeyFromPresignedUrl(uploadUrl);
				uploadedFileKey = fileUrl;

				await uploadPresensiFile(uploadUrl, selectedFile);

				payload.dokumenUrl = fileUrl;
			} catch {
				toast.error('Gagal mengunggah file', { description: 'Pastikan file Anda sesuai ketentuan.' });
				if (uploadedFileKey) {
					await deletePresensiFile(uploadedFileKey).catch(() => {});
				}
				return;
			}
		}

		let fileToDeleteOnSuccess: string | null = null;
		if (initialData?.dokumenUrl && (selectedFile || formData.dokumenUrl === null)) {
			fileToDeleteOnSuccess = initialData.dokumenUrl;
		}

		const request = initialData?.id
			? updatePresensiHariLibur(initialData.id, payload)
			: createPresensiHariLibur(payload);

		await request
			.then(async () => {
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: initialData?.id });
				toast.success('Berhasil', { description: 'Hari libur berhasil disimpan.' });
				if (fileToDeleteOnSuccess) {
					const key = fileToDeleteOnSuccess.replace(/^\//, '');
					await deletePresensiFile(key).catch(() => {});
				}
				handleClose();
			})
			.catch(async (e) => {
				if (uploadedFileKey) {
					await deletePresensiFile(uploadedFileKey).catch(() => {});
				}

				const { description, fieldErrors } = getFieldErrors(e, Object.keys(formData));
				toast.error('Gagal menyimpan', { description });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof typeof formData, { message });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form
				className='grid grow grid-cols-1 gap-x-3 gap-y-2 overflow-auto px-3 py-2 md:grid-cols-[auto_minmax(0,1fr)] md:px-6'
				id='formHariLibur'
				onSubmit={handleSubmit(onSubmit)}
			>
				<div className='bg-popover mx-auto h-fit rounded-md border shadow-md md:row-span-4'>
					<Controller
						control={control}
						name='tanggal'
						render={({ field, fieldState: { error } }) => (
							<div className='flex flex-col gap-1.5 p-1'>
								<CalendarMultiple onChange={field.onChange} value={field.value || []} />
								{error?.message && (
									<span className='fade-in-50 animate-in text-destructive px-3 pb-2 text-xs font-semibold duration-200'>
										{error.message}
									</span>
								)}
							</div>
						)}
					/>
				</div>

				<FormTextField
					control={control}
					fieldName='nama'
					label='Nama Hari Libur'
					placeholder='Masukkan nama hari libur...'
					required
				/>
				<FormSelectField
					control={control}
					fieldName='tipe'
					items={tipeOptions}
					label='Kategori'
					required
				/>
				<FormTextField
					control={control}
					fieldName='keterangan'
					label='Keterangan'
					placeholder='Keterangan opsional...'
				/>
				<FileField
					accept='image/jpeg,image/png,image/jpg,image/webp,application/pdf'
					label='Dokumen Surat Keputusan (SK)'
					onChange={(file) => {
						if (file && !Array.isArray(file)) {
							const allowedTypes = [
								'image/jpeg',
								'image/png',
								'image/jpg',
								'image/webp',
								'application/pdf'
							];
							if (!allowedTypes.includes(file.type)) {
								toast.error('Gagal memilih file', {
									description: 'Hanya diperbolehkan mengunggah gambar atau berkas PDF.'
								});
								return;
							}
							setSelectedFile(file);
						}
					}}
					onClear={() => {
						setSelectedFile(null);
						setValue('dokumenUrl', null);
					}}
					value={
						selectedFile ? selectedFile.name : dokumenUrl ? dokumenUrl.split('/').pop() || 'Lihat SK' : ''
					}
				/>
			</form>
			<div className='form-actions mt-6 flex justify-end gap-3 border-t pt-4'>
				<Button
					className='text-xs font-medium'
					disabled={isSubmitting}
					onClick={handleClose}
					type='button'
					variant='outline'
				>
					Kembali
				</Button>
				<Button
					className='text-xs font-medium'
					disabled={isSubmitting}
					form='formHariLibur'
					type='submit'
				>
					Simpan
				</Button>
			</div>
		</>
	);
};
