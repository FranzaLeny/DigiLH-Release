'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { APP_CONFIG } from '@/shared/config/app-config';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { cn } from '@/shared/utils/css';
import { resetFormEmpty } from '@/shared/utils/form';
import { resizeImages } from '@/shared/utils/image';
import { zodResolver } from '@/shared/utils/zod';
import { deleteBuktiPengaduan, getUploadUrlBuktiPengaduan } from '../../actions';
import { QUERY_KEYS } from '../../constants';
import { useEmailPengaduan } from '../../hooks';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	PengaduanCreateSchema
} from '../../schema';
import { createPengaduan, getDefaultPengaduanValues, uploadBuktiPengaduan } from '../../service';
import type { PengaduanCreateInput } from '../../types';
import { StepDetail } from './create-steps/step-detail';
import { StepIdentitas } from './create-steps/step-identitas';
import { StepKonfirmasi } from './create-steps/step-konfirmasi';
import { StepLokasi } from './create-steps/step-lokasi';
import { StepPenerima } from './create-steps/step-penerima';
import { StepSumber } from './create-steps/step-sumber';

type SharedKeys = Extract<keyof PengaduanCreateInput, keyof OutputCreateSchema>;
type PengaduanCreateData = Pick<PengaduanCreateInput, SharedKeys>;

type StepConfig = {
	id: 'identitas' | 'sumber' | 'detail' | 'lokasi' | 'konfirmasi' | 'penerima';
	title: string;
	description: string;
	fields: (SharedKeys | 'isConfirmed' | 'images')[];
};

const STEPS: StepConfig[] = [
	{
		id: 'identitas',
		title: 'Pelapor',
		description: 'Data diri pelapor',
		fields: [
			'namaPelapor',
			'emailPelapor',
			'teleponPelapor',
			'noWaPelapor',
			'alamatPelapor',
			'desaPelapor',
			'kecamatanPelapor',
			'kabupatenPelapor',
			'provinsiPelapor',
			'hubunganPelapor'
		]
	},
	{
		id: 'sumber',
		title: APP_CONFIG.isEnvironmentalWeb ? 'Pencemaran' : 'Lokasi',
		description: APP_CONFIG.isEnvironmentalWeb ? 'Dugaan sumber pencemaran' : 'Lokasi Permasalahan',
		fields: [
			'sumberPencemaran',
			'jenisKegiatan',
			'alamatTerlapor',
			'teleponTerlapor',
			'desaPencemaran',
			'kecamatanPencemaran',
			'kabupatenPencemaran',
			'provinsiPencemaran'
		]
	},
	{
		id: 'detail',
		title: 'Uraian',
		description: 'Detail uraian dan dampak',
		fields: ['mediaLingkungan', 'keteranganPengaduanSebelumnya', 'dampak', 'harapanTindakan']
	},
	{
		id: 'lokasi',
		title: 'Lokasi',
		description: 'Waktu, lokasi, dan foto',
		fields: ['tanggalKejadian', 'waktuKejadian', 'lokasi', 'latitude', 'longitude']
	},
	{
		id: 'penerima',
		title: 'Penerima',
		description: 'Penerima laporan',
		fields: ['namaPenerima', 'jabatanPenerima', 'nipPenerima']
	},
	{
		id: 'konfirmasi',
		title: 'Bukti & Konfirmasi',
		description: 'Pernyataan dan kirim',
		fields: ['images', 'isConfirmed']
	}
];

const isBlob = (preview?: string) => preview?.startsWith('blob');

export const CreateForm = ({ isPublic }: { isPublic?: boolean }) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [currentStep, setCurrentStep] = useState(0);
	const topRef = useRef<HTMLDivElement>(null);
	const [isPending, startTransition] = useTransition();
	const { setEmail } = useEmailPengaduan();
	const form = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(PengaduanCreateSchema),
		mode: 'onTouched',
		defaultValues: getDefaultPengaduanValues()
	});

	const {
		handleSubmit,
		trigger,
		reset,
		setError,
		formState: { isSubmitting, isValid, isDirty }
	} = form;

	const canSubmit = isDirty && isValid && !isSubmitting;

	const goToStep = (step: number) => {
		setCurrentStep(step);
		topRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		const { isConfirmed, images, ...rest } = data;

		if (!isValid) {
			toast.error('Harap lengkapi data yang valid');
			return;
		}
		if (!isConfirmed) {
			toast.error('Harap konfirmasi bahwa data yang Anda masukkan sudah benar');
			return;
		}
		const newImageFiles = images.filter((img) => isBlob(img.preview))?.map((img) => img.file as File);
		let uploadedImageIds: string[] = [];
		try {
			if (newImageFiles.length > 0) {
				const toastId = toast.loading('Mengunggah gambar...', { position: 'top-right' });
				const resizedImages = await resizeImages(newImageFiles, {
					maxFileSizeKB: 512,
					maxHeight: 800,
					maxWidth: 800
				});
				const buktiMetaFiles = resizedImages.map((i) => i.type);
				const imageUploadUrls = await getUploadUrlBuktiPengaduan({
					types: buktiMetaFiles,
					jenisBukti: 'laporan'
				});
				const uploadPromises = imageUploadUrls.map(async (url, index) => {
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
			const payload: PengaduanCreateData = {
				...rest,
				buktiKejadian: uploadedImageIds.length > 0 ? uploadedImageIds.join(',') : null
			};
			const res = await createPengaduan(payload);

			await invalidateQueries(QUERY_KEYS.all);
			toast.success('Pengaduan berhasil dibuat');

			if (res.id) {
				setEmail(res.id, data.emailPelapor || '');
				await new Promise((resolve) => {
					setCurrentStep(0);
					resetFormEmpty(reset);
					resolve(true);
				});

				if (isPublic) {
					router.push(`/lapor/${res.id}`);
				} else {
					router.push(`/layanan/pengaduan/${res.id}/view`);
				}
			}
		} catch (e) {
			if (uploadedImageIds.length > 0) {
				await deleteBuktiPengaduan(uploadedImageIds).catch(() => {
					toast.error('Bukti gagal dihapus');
				});
			}

			const keys = Object.keys(data).filter((k) => k !== 'images') as (keyof PengaduanCreateData)[];
			const { description, fieldErrors } = getFieldErrors(e, keys);

			toast.error('Gagal', {
				description: description || 'Terjadi kesalahan saat menambah data pengaduan'
			});

			if (fieldErrors.length > 0) {
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});

				const step = STEPS.findIndex(({ fields }) =>
					fields.some((v) => fieldErrors.some((fe) => fe.key === v))
				);
				if (step !== -1) goToStep(step);
			}
		}
	};

	const nextStep = () => {
		if (currentStep >= STEPS.length - 1) return;
		startTransition(async () => {
			const fields = STEPS[currentStep].fields;
			const isStepValid = await trigger(fields, { shouldFocus: true });

			if (isStepValid) {
				const isSkipPenerima = isPublic && STEPS[currentStep + 1]?.id === 'penerima';
				const step = Math.min(STEPS.length - 1, currentStep + (isSkipPenerima ? 2 : 1));
				goToStep(step);
			}
		});
	};

	const prevStep = () => {
		if (currentStep <= 0) return;
		const isSkipPenerima = isPublic && STEPS[currentStep - 1]?.id === 'penerima';
		const step = Math.max(0, currentStep - (isSkipPenerima ? 2 : 1));
		goToStep(step);
	};

	const handleBack = () => {
		setCurrentStep(0);
		resetFormEmpty(reset);
		if (isPublic) {
			router.push('/lapor');
		} else {
			router.push('/layanan/pengaduan');
		}
	};

	const handleTabChange = (value: string) => {
		startTransition(async () => {
			for await (const [index, step] of STEPS.entries()) {
				const isTarget = step.id === value;
				const isNext = index >= currentStep;
				if (isNext && !isTarget) {
					const isStepValid = await trigger(STEPS[index].fields, { shouldFocus: true });
					if (!isStepValid) {
						goToStep(index);
						break;
					}
				} else if (isTarget) {
					goToStep(index);
					break;
				}
			}
		});
	};

	const isLastStep = currentStep === STEPS.length - 1;

	return (
		<div className={cn('relative', isPublic ? 'scroll-mt-13' : '')} ref={topRef}>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<FormProvider {...form}>
				<form className='space-y-4' id='formCreatePengaduan' onSubmit={handleSubmit(onSubmit)}>
					<Tabs onValueChange={handleTabChange} value={STEPS[currentStep].id}>
						<TabsList>
							{STEPS.map((step) =>
								isPublic && step.id === 'penerima' ? null : (
									<TabsTrigger
										className='1'
										disabled={isPending || isSubmitting}
										key={step.id}
										value={step.id}
									>
										{step.title}
									</TabsTrigger>
								)
							)}
						</TabsList>
						<TabsContent className='card' value='identitas'>
							<StepIdentitas />
						</TabsContent>
						<TabsContent className='card' value='sumber'>
							<StepSumber />
						</TabsContent>
						<TabsContent className='card' value='detail'>
							<StepDetail />
						</TabsContent>
						<TabsContent className='card' value='lokasi'>
							<StepLokasi startTransition={startTransition} />
						</TabsContent>
						<TabsContent className='card' value='penerima'>
							<StepPenerima />
						</TabsContent>
						<TabsContent className='card' value='konfirmasi'>
							<StepKonfirmasi />
						</TabsContent>
					</Tabs>
				</form>
			</FormProvider>
			<div className='bg-card mt-2 grid grid-cols-2 gap-4 rounded-lg border p-4 shadow-sm lg:grid-cols-4 lg:p-6'>
				<Button
					className='col-start-1 row-start-2 lg:row-start-1'
					disabled={isSubmitting}
					onClick={handleBack}
					type='button'
					variant='destructive'
				>
					Batal & Kembali
				</Button>
				<Button
					disabled={isSubmitting || isPending || currentStep === 0}
					onClick={prevStep}
					type='button'
					variant='outline'
				>
					Sebelumnya
				</Button>
				<Button disabled={isSubmitting || isPending || isLastStep} onClick={nextStep} variant='outline'>
					Selanjutnya
				</Button>

				<Button
					disabled={!canSubmit || !isLastStep || isPending}
					form='formCreatePengaduan'
					type='submit'
				>
					Kirim Pengaduan
				</Button>
			</div>
		</div>
	);
};
