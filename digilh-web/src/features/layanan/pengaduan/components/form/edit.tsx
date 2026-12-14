'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { type Path, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormDateField } from '@/shared/components/field/date';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { ImagesUpload } from '@/shared/components/ui/image-upload';
import { Link } from '@/shared/components/ui/link';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { FileWithPreview } from '@/shared/hooks/use-file-upload';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resizeImages } from '@/shared/utils/image';
import { getStorageUrl } from '@/shared/utils/storage';
import { zodResolver } from '@/shared/utils/zod';
import { deleteBuktiPengaduan, getUploadUrlBuktiPengaduan } from '../../actions';
import { QUERY_KEYS } from '../../constants';
import {
	type InputUpdateSchema,
	type OutputUpdateSchema,
	PengaduanUpdateSchema
} from '../../schema';
import { getDefaultPengaduanValues, updatePengaduan, uploadBuktiPengaduan } from '../../service';
import type { Pengaduan } from '../../types';

const isBlob = (preview?: string) => preview?.startsWith('blob');

export const EditForm = ({ data, onClose }: { data: Pengaduan; onClose?: () => void }) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();

	const {
		handleSubmit,
		control,
		setError,
		setValue,
		formState: { isSubmitting, isValid, errors, isDirty, dirtyFields }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(PengaduanUpdateSchema),
		mode: 'all',
		defaultValues: getDefaultPengaduanValues(data)
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () =>
		onClose ? onClose() : router.push(`/layanan/pengaduan/${data.id}/view`);

	const handleSubmitPengaduanUpdate = async (formValues: OutputUpdateSchema) => {
		const { images = [], ...updatePayload } = formValues;

		try {
			const existingImageIds = data?.buktiTindakan?.split(',').filter(Boolean) || [];
			const isImagesTouched = Boolean(dirtyFields.images);
			const existingImages = images.filter((img) => !isBlob(img.preview));
			const newImages = images.filter((img) => isBlob(img.preview));
			const activeExistingIds = isImagesTouched
				? existingImages.map((img) => img.id)
				: existingImageIds;
			const removedImageIds = isImagesTouched
				? existingImageIds.filter((id) => !activeExistingIds.includes(id))
				: [];
			const newImageFiles = newImages.map((img) => img.file as File);
			let uploadedImageIds: string[] = [];

			if (newImageFiles.length > 0) {
				const toastId = toast.loading('Mengunggah gambar...');
				const resizedImages = await resizeImages(newImageFiles, {
					maxFileSizeKB: 512,
					maxHeight: 800,
					maxWidth: 800
				});

				const uploadMetadata = resizedImages.map((file) => file.type);

				const uploadUrls = await getUploadUrlBuktiPengaduan({
					types: uploadMetadata,
					jenisBukti: 'tindak-lanjut'
				});

				if (!uploadUrls || uploadUrls.length === 0) {
					toast.dismiss(toastId);
					throw new Error('Gagal mendapatkan URL upload');
				}

				const uploadPromises = uploadUrls.map(async (url, index) => {
					const file = resizedImages[index];

					if (!url || !file) return null;

					try {
						const uploadedPath = await uploadBuktiPengaduan(url, file);
						toast.success(`Gambar ${file.name} berhasil diunggah`);
						return uploadedPath;
					} catch {
						toast.error(`Gambar ${file.name} gagal diunggah`);
						return null;
					}
				});

				const results = await Promise.all(uploadPromises);

				uploadedImageIds = results.filter((id): id is string => id !== null);

				toast.dismiss(toastId);
			}

			const finalImageIds = [...new Set([...activeExistingIds, ...uploadedImageIds])];

			await updatePengaduan(data.id, {
				...updatePayload,
				buktiTindakan: finalImageIds.length > 0 ? finalImageIds.join(',') : null
			});

			if (removedImageIds.length > 0) {
				await deleteBuktiPengaduan(removedImageIds).catch(() => {});
			}

			await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
			toast.success('Pengaduan berhasil diupdate');
			handleClose();
		} catch (error) {
			const keys = Object.keys(updatePayload) as (keyof OutputUpdateSchema)[];

			const { description, fieldErrors } = getFieldErrors(error, keys);

			toast.error('Gagal', {
				description: description || 'Terjadi kesalahan saat mengubah data pengaduan'
			});

			fieldErrors.forEach(({ key, message }) => {
				setError(key as Path<OutputUpdateSchema>, { message });
			});
		}
	};

	const defaultImages = useMemo(() => {
		if (!data.buktiTindakan) return [];

		return data.buktiTindakan
			.split(',')
			.filter(Boolean)
			.map((imagePath) => {
				const segments = imagePath.split('/');
				const fileName = segments.at(-1) || '';
				const extension = fileName.includes('.') ? fileName.split('.').pop() : 'webp';

				return {
					name: fileName,
					size: 0,
					type: `image/${extension}`,
					url: getStorageUrl(imagePath),
					id: imagePath
				};
			});
	}, [data.buktiTindakan]);

	const handleImageChange = useCallback(
		(images: FileWithPreview[]) => {
			setValue('images', images, { shouldDirty: true, shouldValidate: true });
		},
		[setValue]
	);

	return (
		<div className='bg-card text-card-foreground relative rounded-xl border shadow'>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<div className='bg-muted/20 flex flex-col space-y-1.5 border-b p-6'>
				<h3 className='leading-none font-bold tracking-tight'>Form Tindak Lanjut</h3>
				<p className='text-muted-foreground text-sm'>
					Silahkan update status dan berikan respon terhadap laporan ini.
				</p>
			</div>
			<div className='p-6'>
				<form
					className='grid gap-6'
					id='formUpdatePengaduan'
					onSubmit={handleSubmit(handleSubmitPengaduanUpdate)}
				>
					<div className='flex flex-wrap gap-4 *:flex-1 *:md:min-w-sm'>
						<FormTextField
							control={control}
							fieldName='namaPenerima'
							label='Nama Penerima'
							placeholder='Nama staf/pejabat penerima'
							required
						/>
						<FormTextField
							control={control}
							fieldName='nipPenerima'
							label='NIP penerima'
							placeholder='NIP penerima'
						/>
						<FormTextField
							control={control}
							fieldName='jabatanPenerima'
							label='Jabatan'
							placeholder='Jabatan penerima'
							required
						/>

						<FormDateField
							control={control}
							fieldName='tanggalTindakan'
							label='Tanggal Tindakan'
							placeholder='Pilih tanggal'
							required
						/>
						<FormTextField
							control={control}
							description='Waktu Mulai Tindakan'
							fieldName='waktuTindakan'
							label='Waktu Tindakan'
							required
							type='time'
						/>
						<FormTextField
							control={control}
							fieldName='jenisTindakan'
							label='Jenis Tindakan'
							placeholder='Contoh: Verifikasi Lapangan, Mediasi, dll'
						/>
					</div>
					<FormTextareaField
						control={control}
						fieldName='uraianTindakan'
						label='Uraian Tindakan'
						placeholder='Jelaskan tindakan yang dilakukan...'
						rows={3}
					/>

					<ImagesUpload
						accept='image/*'
						errorMessages={errors?.images ? ['Gambar tidak valid'] : undefined}
						imageProps={{ height: 128, width: 512 }}
						initialFiles={defaultImages}
						maxFiles={4}
						multiple
						onFilesChange={handleImageChange}
					/>
				</form>
				<div className='flex items-center justify-end gap-2 pt-4'>
					<Button
						nativeButton={false}
						render={<Link href={`/layanan/pengaduan/${data.id}/view`} prefetch={false} />}
						type='button'
						variant='outline'
					>
						Batal
					</Button>
					<Button disabled={!canSubmit} form='formUpdatePengaduan' type='submit'>
						{isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
					</Button>
				</div>
			</div>
		</div>
	);
};
