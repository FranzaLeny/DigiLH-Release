'use client';

import { RotateCcwIcon, SparklesIcon } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { getFieldErrors } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import { BERITA_AI_CACHE_KEY, INITIAL_AI_DEFAULT_VALUES } from '../../constants';
import {
	BeritaGenerateAiSchema,
	type InputBeritaGenerateAiSchema,
	type OutputBeritaGenerateAiSchema
} from '../../schema';
import { generateBeritaAi } from '../../service';
import type { BeritaAiGeneratedResult } from '../../types';

export type GenerateAiDialogProps = {
	open: boolean;
	onClose: () => void;
	onApply: (data: BeritaAiGeneratedResult) => void;
};

export const GenerateAiDialog = ({ open, onClose, onApply }: GenerateAiDialogProps) => {
	const [isPending, startTransition] = useTransition();
	const [activeStepMessage, setActiveStepMessage] = useState<string>('');

	const {
		control,
		handleSubmit,
		setError,
		reset,
		watch,
		formState: { isSubmitting }
	} = useForm<InputBeritaGenerateAiSchema, unknown, OutputBeritaGenerateAiSchema>({
		resolver: zodResolver(BeritaGenerateAiSchema),
		defaultValues: INITIAL_AI_DEFAULT_VALUES
	});

	const isLoading = isPending || isSubmitting;

	// Hydrate draf form dari localStorage saat dialog dibuka
	useEffect(() => {
		if (open) {
			try {
				const cached = localStorage.getItem(BERITA_AI_CACHE_KEY);
				if (cached) {
					const parsed = JSON.parse(cached);
					reset({ ...INITIAL_AI_DEFAULT_VALUES, ...parsed });
				}
			} catch {
				// Abaikan jika data tersimpan rusak
			}
		}
	}, [open, reset]);

	// Simpan perubahan form ke localStorage agar aman jika ingin regenerate ulang
	useEffect(() => {
		const subscription = watch((values) => {
			try {
				localStorage.setItem(BERITA_AI_CACHE_KEY, JSON.stringify(values));
			} catch {
				// Abaikan jika quota penyimpanan bermasalah
			}
		});
		return () => subscription.unsubscribe();
	}, [watch]);

	const handleResetDraft = () => {
		try {
			localStorage.removeItem(BERITA_AI_CACHE_KEY);
		} catch {
			// Abaikan storage error
		}
		reset(INITIAL_AI_DEFAULT_VALUES);
		toast.info('Form AI Dikosongkan', {
			description: 'Draf input AI pada perangkat ini telah dibersihkan.'
		});
	};

	const handleOpenChange = (isOpen: boolean) => {
		if (!isOpen && !isLoading) {
			onClose();
		}
	};

	const onSubmit = (formData: OutputBeritaGenerateAiSchema) => {
		startTransition(async () => {
			try {
				setActiveStepMessage('Menghubungkan ke Gemini AI untuk menyusun naskah berita...');
				const result = await generateBeritaAi(formData);

				if (!result?.judul || !result?.konten) {
					throw new Error('Hasil tanggapan AI tidak memuat judul atau konten berita yang valid.');
				}

				onApply(result);
				toast.success('Berita Berhasil Dibuat', {
					description: 'Naskah draf liputan berita telah dimasukkan ke dalam formulir editor.'
				});
				// Draf input sengaja tidak direset agar dapat digunakan kembali untuk regenerate ulang
				onClose();
			} catch (e) {
				const keys = Object.keys(formData) as (keyof OutputBeritaGenerateAiSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);

				toast.error('Gagal Generate Berita', {
					description:
						description ||
						(e instanceof Error ? e.message : 'Terjadi kesalahan sistem saat memproses berita')
				});

				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			} finally {
				setActiveStepMessage('');
			}
		});
	};

	return (
		<Dialog onOpenChange={handleOpenChange} open={open}>
			<DialogContent className='flex max-h-[92vh] w-full max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl'>
				<DialogHeader className='flex flex-row items-center justify-between border-b px-6 py-4'>
					<div className='flex items-center gap-2.5'>
						<div className='flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400'>
							<SparklesIcon className='size-4.5' />
						</div>
						<div>
							<DialogTitle className='text-foreground text-lg font-bold tracking-tight'>
								Bantu Tulis Berita (Gemini AI)
							</DialogTitle>
							<DialogDescription className='text-muted-foreground text-xs'>
								Cukup isi Nama Kegiatan (wajib, min 3 karakter). Kolom lainnya bersifat opsional.
							</DialogDescription>
						</div>
					</div>

					<Button
						className='text-muted-foreground hover:text-foreground h-8 gap-1.5 text-xs'
						disabled={isLoading}
						onClick={handleResetDraft}
						size='sm'
						title='Bersihkan data draf form AI dari penyimpanan perangkat'
						type='button'
						variant='ghost'
					>
						<RotateCcwIcon className='size-3.5' />
						<span className='hidden sm:inline'>Reset Draf</span>
					</Button>
				</DialogHeader>

				<form className='flex flex-1 flex-col overflow-hidden' onSubmit={handleSubmit(onSubmit)}>
					<div className='flex-1 space-y-4 overflow-y-auto px-6 py-5'>
						{/* Nama Kegiatan (Wajib) */}
						<FormTextareaField
							control={control}
							description='Judul resmi acara atau agenda kedinasan (Wajib, minimal 3 karakter)'
							disabled={isLoading}
							fieldName='namaKegiatan'
							label='Nama Kegiatan'
							placeholder='Contoh: Bimbingan Teknis Pengelolaan Sampah dan Bank Sampah'
							required
						/>

						{/* Waktu & Tempat serta Penyelenggara */}
						<FormTextareaField
							control={control}
							description='Boleh kosong'
							disabled={isLoading}
							fieldName='waktuTempat'
							label='Waktu & Tempat'
							placeholder='Contoh: Kamis, 16 Oktober 2026 di Aula DLH'
						/>
						<FormTextareaField
							control={control}
							description='Boleh kosong'
							disabled={isLoading}
							fieldName='penyelenggara'
							label='Penyelenggara / Bidang'
							placeholder='Contoh: Bidang Pengelolaan Sampah & Limbah B3'
						/>

						{/* Grid Baris 2: Pejabat & Peserta */}
						<FormTextareaField
							control={control}
							description='Boleh kosong'
							disabled={isLoading}
							fieldName='pejabatTokoh'
							label='Pejabat / Tokoh Kunci'
							placeholder='Contoh: Kepala Dinas LH (Drs. H. Ahmad Fauzi)'
						/>
						<FormTextareaField
							control={control}
							description='Boleh kosong'
							disabled={isLoading}
							fieldName='peserta'
							label='Peserta Kegiatan'
							placeholder='Contoh: 30 kepala desa, kader bank sampah'
						/>

						{/* Tujuan Acara */}
						<FormTextareaField
							control={control}
							description='1–2 poin alasan kegiatan diselenggarakan (Boleh kosong)'
							disabled={isLoading}
							fieldName='tujuanAcara'
							label='Tujuan Acara'
							placeholder='Contoh: Meningkatkan kapasitas pengurus bank sampah dalam pencatatan dan reduksi timbulan sampah'
							rows={2}
						/>

						{/* Kutipan / Arahan Pimpinan */}
						<FormTextareaField
							control={control}
							description='Rangkuman 1–3 poin penting pesan pimpinan/narasumber (Boleh kosong)'
							disabled={isLoading}
							fieldName='kutipanPimpinan'
							label='Kutipan / Arahan Pimpinan'
							placeholder='Contoh: Pengelolaan sampah harus dimulai dari pemilahan di rumah tangga masing-masing warga'
							rows={2}
						/>

						{/* Hasil / Rencana Tindak Lanjut */}
						<FormTextareaField
							control={control}
							description='Output nyata dari kegiatan atau rencana lanjutan (Boleh kosong)'
							disabled={isLoading}
							fieldName='tindakLanjut'
							label='Hasil / Rencana Tindak Lanjut'
							placeholder='Contoh: Penyerahan timbangan digital percontohan dan jadwal monitoring lapangan pekan depan'
							rows={2}
						/>

						{/* Catatan Tambahan / Gaya Bahasa */}
						<FormTextareaField
							control={control}
							description='Instruksi khusus gaya bahasa, penekanan poin, atau target audiens (Boleh kosong)'
							disabled={isLoading}
							fieldName='catatanTambahan'
							label='Catatan Tambahan'
							placeholder='Contoh: Gunakan gaya bahasa optimis, komunikatif, dan tekankan keterlibatan masyarakat'
							rows={2}
						/>

						{/* Loading indicator text */}
						{isLoading && activeStepMessage && (
							<div className='flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-50/50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300'>
								<Spinner className='size-4 text-emerald-600 dark:text-emerald-400' />
								<span>{activeStepMessage}</span>
							</div>
						)}
					</div>

					<DialogFooter className='bg-muted/20 border-t px-6 py-3 sm:justify-between'>
						<p className='text-muted-foreground hidden text-xs sm:block'>
							AI akan menyusun judul, waktu baca, ringkasan, naskah TipTap, dan tagar berita.
						</p>

						<div className='flex items-center justify-end gap-2'>
							<Button disabled={isLoading} onClick={onClose} type='button' variant='outline'>
								Batal
							</Button>
							<Button disabled={isLoading} type='submit' variant='secondary'>
								{isLoading ? (
									<>
										<Spinner className='mr-1.5 size-4' />
										<span>Menyusun Berita...</span>
									</>
								) : (
									<>
										<SparklesIcon className='mr-1.5 size-4 text-amber-500' />
										<span>Generate Berita</span>
									</>
								)}
							</Button>
						</div>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
