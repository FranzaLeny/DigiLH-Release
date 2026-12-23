'use client';

import { SparklesIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { CheckboxField } from '@/shared/components/field/checkbox';
import { FormTagsField } from '@/shared/components/field/tags';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Label } from '@/shared/components/ui/shadcn/label';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { isStorageKey } from '@/shared/utils/storage';
import { zodResolver } from '@/shared/utils/zod';
import { deleteBeritaImage, getBeritaImageUploadUrl, refetchBeritaCache } from '../../actions';
import { INITIAL_DEFAULT_VALUES, PATHNAME, QUERY_KEYS } from '../../constants';
import { BeritaCreateSchema, type InputCreateSchema, type OutputCreateSchema } from '../../schema';
import { createBerita, updateBerita, uploadBeritaFile } from '../../service';
import type { Berita, BeritaAiGeneratedResult } from '../../types';
import { GenerateAiDialog } from '../common/generate-ai-dialog';
import { FormKategoriSelect } from '../common/kategori-select';
import { ThumbnailUpload } from '../common/thumbnail-upload';
import { TipTapEditor } from '../common/tiptap-editor';

type UpsertFormProps = { data?: Berita; id?: string; onClose?: () => void };

export const UpsertForm = ({ data, id, onClose }: UpsertFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
	const [editorContent, setEditorContent] = useState<Record<string, unknown> | null>(
		(data?.konten as Record<string, unknown>) || null
	);

	const isEdit = !!id || !!data?.id;
	const activeId = id || data?.id || '';

	// Form default values
	const defaultValues: OutputCreateSchema = {
		judul: data?.judul || INITIAL_DEFAULT_VALUES.judul,
		kategoriId: data?.kategoriId || INITIAL_DEFAULT_VALUES.kategoriId,
		waktuBaca: data?.waktuBaca ?? INITIAL_DEFAULT_VALUES.waktuBaca,
		ringkasan: data?.ringkasan || INITIAL_DEFAULT_VALUES.ringkasan,
		konten: (data?.konten as Record<string, unknown>) || INITIAL_DEFAULT_VALUES.konten,
		tags: data?.tags || INITIAL_DEFAULT_VALUES.tags,
		gambarSampul: data?.gambarSampul ?? null,
		captionGambar: data?.captionGambar ?? null,
		penulis: data?.penulis ?? null,
		apakahHeadline: data?.apakahHeadline ?? false
	};

	const {
		control,
		handleSubmit,
		setValue,
		watch,
		setError,
		reset,
		formState: { errors }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(BeritaCreateSchema),
		defaultValues
	});

	const watchThumbnail = watch('gambarSampul');
	const watchHeadline = watch('apakahHeadline');

	const handleEditorChange = (contentJson: Record<string, unknown>) => {
		setValue('konten', contentJson, { shouldValidate: true });
	};

	const handleApplyAi = (result: BeritaAiGeneratedResult) => {
		setValue('judul', result.judul, { shouldValidate: true });
		if (result.waktuBaca) {
			setValue('waktuBaca', result.waktuBaca, { shouldValidate: true });
		}
		setValue('konten', result.konten, { shouldValidate: true });
		setValue('captionGambar', result.captionGambar, { shouldValidate: true });
		if (result.tags && result.tags.length > 0) {
			setValue('tags', result.tags, { shouldValidate: true });
		}
		if (result.ringkasan) {
			setValue('ringkasan', result.ringkasan, { shouldValidate: true });
		}
		setEditorContent(result.konten);
	};

	const onSubmit = (formData: OutputCreateSchema) => {
		startTransition(async () => {
			let uploadedKey: string | null = null;
			try {
				let finalGambarSampul = formData.gambarSampul;

				if (selectedFile) {
					const presignedUrl = await getBeritaImageUploadUrl({
						fileType: selectedFile.type || 'image/webp'
					});

					if (!presignedUrl) {
						throw new Error('Gagal mendapatkan URL upload penyimpanan');
					}

					uploadedKey = await uploadBeritaFile(presignedUrl, selectedFile);
					finalGambarSampul = uploadedKey;
				}

				const contentPayload: OutputCreateSchema = { ...formData, gambarSampul: finalGambarSampul };

				if (isEdit) {
					await updateBerita(activeId, contentPayload);
					const oldImage = data?.gambarSampul;
					if (oldImage && oldImage !== finalGambarSampul && isStorageKey(oldImage)) {
						await deleteBeritaImage(oldImage).catch(() => {});
					}
					toast.success('Berhasil', { description: 'Berita berhasil diperbarui' });
				} else {
					await createBerita(contentPayload);
					toast.success('Berhasil', { description: 'Berita baru berhasil dibuat' });
				}

				await invalidateQueries(QUERY_KEYS.all);
				await refetchBeritaCache().catch(() => {});

				reset(INITIAL_DEFAULT_VALUES);
				if (onClose) {
					onClose();
				} else {
					router.push(PATHNAME);
				}
			} catch (e) {
				if (uploadedKey) {
					await deleteBeritaImage(uploadedKey).catch(() => {});
				}
				const keys = Object.keys(formData) as (keyof OutputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);

				toast.error('Gagal Menyimpan Berita', {
					description: description || 'Terjadi kesalahan sistem'
				});

				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof InputCreateSchema, { message, type: 'value' });
				});
			}
		});
	};

	const handleCancel = () => {
		resetFormEmpty(reset);
		if (onClose) {
			onClose();
		} else {
			router.push(PATHNAME);
		}
	};

	return (
		<section className='relative h-fit w-full grow overflow-auto p-4 pb-32 sm:p-6 sm:pb-36'>
			<LoadingOverlay isLoading={isPending}>Menyimpan perubahan berita...</LoadingOverlay>

			<form className='flex flex-col gap-6' onSubmit={handleSubmit(onSubmit)}>
				{/* Top Bar Navigation / Action Header */}
				<div className='flex flex-wrap items-center justify-between gap-4 border-b pb-4'>
					<div>
						<h1 className='text-foreground text-2xl font-bold tracking-tight'>
							{isEdit ? 'Ubah Berita' : 'Tulis Berita Baru'}
						</h1>
						<p className='text-muted-foreground text-xs sm:text-sm'>
							Kelola naskah siaran pers, liputan kegiatan, dan dokumentasi kedinasan
						</p>
					</div>

					<div className='flex items-center gap-2'>
						<Button
							className='border-emerald-600/30 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-400 dark:hover:bg-emerald-950/30'
							disabled={isPending}
							onClick={() => setIsAiDialogOpen(true)}
							type='button'
							variant='outline'
						>
							<SparklesIcon className='mr-1.5 size-4 text-emerald-600 dark:text-emerald-400' />
							<span>Bantu Tulis (AI)</span>
						</Button>

						<Button disabled={isPending} onClick={handleCancel} type='button' variant='outline'>
							Batal
						</Button>

						<Button disabled={isPending} type='submit' variant='secondary'>
							Simpan
						</Button>
					</div>
				</div>

				{/* 2-Column Responsive Layout */}
				<div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
					{/* Area Utama (Kiri): Judul & Kanvas Editor Visual (8 cols) */}
					<div className='space-y-4 lg:col-span-8'>
						{/* Large borderless title input */}
						<div className='max-w-full space-y-1.5'>
							<FormTextareaField
								className='min-w-full'
								control={control}
								disabled={isPending}
								fieldName='judul'
								label='Judul Berita'
								maxLength={60}
								placeholder='Judul Berita atau Liputan Kegiatan...'
								required
								rows={2}
							/>
						</div>

						{/* Visual TipTap Canvas */}
						<div className='space-y-2'>
							<TipTapEditor
								disabled={isPending}
								initialContent={editorContent}
								onChange={handleEditorChange}
								placeholder='Tulis naskah berita, liputan lapangan, atau siaran pers di sini...'
							/>
							{errors.konten && (
								<p className='text-destructive text-xs font-medium'>
									{typeof errors.konten.message === 'string'
										? errors.konten.message
										: 'Naskah berita tidak boleh kosong'}
								</p>
							)}
						</div>
					</div>

					{/* Sidebar Pengaturan (Kanan): 4 cols */}
					<div className='bg-card/60 space-y-6 rounded-xl border p-5 shadow-2xs lg:col-span-4'>
						<h3 className='text-foreground text-base font-semibold'>Pengaturan Berita</h3>

						{/* Kategori Berita */}
						<FormKategoriSelect
							control={control}
							disabled={isPending}
							fieldName='kategoriId'
							label='Kategori'
							required
							withAddButton
						/>
						<FormTextareaField
							control={control}
							description='Maksimal 170 Karakter'
							disabled={isPending}
							fieldName='ringkasan'
							label='Ringkasan'
							maxLength={170}
							placeholder='Tulis ringkasan berita...'
							required
							rows={4}
						/>
						<FormTextField
							control={control}
							description='Estimasi durasi baca (opsional)'
							disabled={isPending}
							fieldName='waktuBaca'
							label='Waktu Baca'
							maxLength={63}
							placeholder='Contoh: 3 menit baca'
						/>
						{/* Upload Thumbnail / Gambar Sampul */}
						<div className='space-y-2'>
							<Label>Gambar Sampul / Thumbnail</Label>
							<ThumbnailUpload
								disabled={isPending}
								onChange={(key) => setValue('gambarSampul', key, { shouldValidate: true })}
								onFileChange={setSelectedFile}
								value={watchThumbnail}
							/>
						</div>

						{/* Caption Gambar */}
						<FormTextField
							control={control}
							disabled={isPending}
							fieldName='captionGambar'
							label='Keterangan Gambar (Caption)'
							placeholder='Contoh: Petugas membersihkan pesisir teluk...'
						/>

						{/* Input Tagar Interaktif */}
						<FormTagsField
							control={control}
							description='Tekan Enter untuk menambahkan tagar'
							disabled={isPending}
							fieldName='tags'
							label='Tagar (Tags)'
							placeholder='Ketik tagar lalu tekan Enter...'
						/>

						{/* Penulis / Liputan */}
						<FormTextField
							control={control}
							disabled={isPending}
							fieldName='penulis'
							label='Penulis / Kontributor'
							placeholder='Contoh: Tim Humas DLH'
						/>

						{/* Checkbox Headline */}
						<div className='bg-muted/20 rounded-lg border p-3'>
							<CheckboxField
								checked={watchHeadline}
								description='Ditampilkan menonjol di banner teratas landing page'
								disabled={isPending}
								label='Jadikan Berita Utama (Headline)'
								onCheckedChange={(checked) =>
									setValue('apakahHeadline', Boolean(checked), { shouldValidate: true })
								}
							/>
						</div>
					</div>
				</div>
			</form>

			<GenerateAiDialog
				onApply={handleApplyAi}
				onClose={() => setIsAiDialogOpen(false)}
				open={isAiDialogOpen}
			/>
		</section>
	);
};
