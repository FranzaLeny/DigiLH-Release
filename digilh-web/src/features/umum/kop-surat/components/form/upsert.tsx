'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { type Path, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/shadcn/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { resizeToWebP } from '@/shared/utils/image';
import { extractKeyFromPresignedUrl, isStorageKey } from '@/shared/utils/storage';
import { zodResolver } from '@/shared/utils/zod';
import { deleteLogoKopSurat, getUploadUrlLogoKopSurat } from '../../actions';
import {
	FIELDS_WITH_STYLE,
	FILE_FIELDS,
	INITIAL_DEFAULT_VALUES,
	INITIAL_GARUDA_VALUES,
	QUERY_KEYS
} from '../../constants';
import {
	type InputCreateSchema,
	KopSuratCreateFormSchema,
	type OutputCreateSchema
} from '../../schema';
import { createKopSurat, updateKopSurat, uploadLogoKopSurat } from '../../service';
import type { KopSurat } from '../../types';
import { FooterSurat, PreviewKopSurat } from '../common/preview';
import { StepBagianAtas } from './steps/bagian-atas';
import { StepBagianBawah } from './steps/bagian-bawah';
import { StepIdentitas } from './steps/identitas';
import { StepLogo } from './steps/logo';

type CreateFormProps = { onClose?: () => void; data?: KopSurat; id?: string };

const STEP_FIELDS: Record<string, Path<InputCreateSchema>[]> = {
	'1': ['skpdId', 'nama', 'jenis'],
	'2': [
		'topBaris1',
		'topBaris1Style',
		'topBaris2',
		'topBaris2Style',
		'topBaris3',
		'topBaris3Style',
		'topBaris4',
		'topBaris4Style',
		'topBaris5',
		'topBaris5Style',
		'topPemisah',
		'bottomBaris1',
		'bottomBaris1Style',
		'bottomBaris2',
		'bottomBaris2Style',
		'bottomBaris3',
		'bottomBaris3Style',
		'bottomBaris4',
		'bottomBaris4Style',

		'bottomPemisah'
	],
	'3': [
		'topLogo1',
		'topLogo1Style',
		'topLogo2',
		'topLogo2Style',
		'bottomLogo1',
		'bottomLogo1Style',
		'bottomLogo2',
		'bottomLogo2Style'
	]
};

export const UpsertKopSuratForm = ({ onClose, data, id }: CreateFormProps) => {
	const { back } = useRouter();
	const [isPending, startTransition] = useTransition();
	const [step, setStep] = useState('1');

	const formControl = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(KopSuratCreateFormSchema),
		mode: 'onTouched',
		defaultValues: { ...INITIAL_DEFAULT_VALUES, ...data }
	});
	const {
		handleSubmit,
		control,
		setError,
		reset,
		setValue,
		watch,
		trigger,
		formState: { isSubmitting, isValid, isDirty }
	} = formControl;

	const { invalidateQueries } = useReactQuery();

	const topRef = useRef<HTMLDivElement>(null);

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const handleTabChange = (tab: string) => {
		startTransition(async () => {
			const isNext = Number(tab) > Number(step);
			if (isNext) {
				const fields = STEP_FIELDS[step];
				const valid = await trigger(fields);
				if (!valid) return;
			}
			setStep(tab);
			topRef.current?.scrollIntoView({ behavior: 'smooth' });
		});
	};

	const handleNext = () => handleTabChange(String(Number(step) + 1));

	const objectUrlsRef = useRef<Record<string, string>>({});

	useEffect(() => {
		const subscription = watch((formValues, { name }) => {
			for (const field of FILE_FIELDS) {
				const fileKey = `${field}_file`;
				const styleField = `${field}Style` as const;

				if (name !== fileKey) continue;
				const file = formValues[fileKey as keyof typeof formValues];
				if (objectUrlsRef.current[field]) {
					URL.revokeObjectURL(objectUrlsRef.current[field]);
					delete objectUrlsRef.current[field];
				}
				if (file instanceof File) {
					const url = URL.createObjectURL(file);

					objectUrlsRef.current[field] = url;

					if (watch(styleField) === null) {
						setValue(styleField, { width: 3, height: 3, objectFit: 'contain' });
					}
					setValue(field, url);
				} else {
					setValue(styleField, null, { shouldDirty: true });
					setValue(field, null, { shouldDirty: true, shouldValidate: true });
				}
			}
		});
		return () => {
			subscription.unsubscribe();
			Object.values(objectUrlsRef.current).forEach(URL.revokeObjectURL);
		};
	}, [watch, setValue]);

	const handleRemoveLogo = (field: (typeof FILE_FIELDS)[number]) => {
		if (objectUrlsRef.current[field]) {
			URL.revokeObjectURL(objectUrlsRef.current[field]);
			delete objectUrlsRef.current[field];
		}
		const fileKey = `${field}_file` as const;
		const styleField = `${field}Style` as const;
		setValue(fileKey, null, { shouldDirty: true });
		setValue(field, null, { shouldDirty: true, shouldValidate: true });
		setValue(styleField, null, { shouldDirty: true });
	};

	const isLoading = isSubmitting || isPending;

	const onSubmit = async (input: OutputCreateSchema) => {
		let uploadToastId: string | number | undefined;
		try {
			const { bottomLogo1_file, bottomLogo2_file, topLogo1_file, topLogo2_file, ...rest } = input;

			let payload = { ...rest };

			const resizedFiles = await Promise.all(
				FILE_FIELDS.map(async (field) => {
					const file = input[`${field}_file` as keyof OutputCreateSchema];
					if (file instanceof File) {
						const style = input[`${field}Style`];
						const maxWidth = style?.width ? style.width * 37.8 : undefined;
						const maxHeight = style?.height ? style.height * 37.8 : undefined;

						const resized = await resizeToWebP(file, { maxWidth, maxHeight, force: true });

						const url = await getUploadUrlLogoKopSurat({
							type: resized.type,
							data: { skpdId: rest.skpdId || data?.skpdId || 'skpd' }
						});
						if (!url) {
							throw new Error('Gagal mendapatkan URL unggah logo kop surat');
						}
						return { field, file: resized, url };
					}
					return null;
				})
			);

			const uploadData = resizedFiles.filter((item) => item !== null);

			if (uploadData.length > 0) {
				uploadToastId = toast.loading('Mengunggah logo...');

				await Promise.all(
					uploadData.map(async ({ field, file, url }) => {
						if (url) {
							await uploadLogoKopSurat(url, file);
							payload = { ...payload, [field]: extractKeyFromPresignedUrl(url) };
						}
					})
				);
				toast.dismiss(uploadToastId);
				uploadToastId = undefined;
			}

			FIELDS_WITH_STYLE.forEach((field) => {
				const text = payload[field as keyof typeof payload];
				const style = payload[`${field}Style` as keyof typeof payload];
				if (!text && style) {
					payload[`${field}Style`] = null;
				}
			});

			await (id ? updateKopSurat(id, payload) : createKopSurat(payload));

			if (id) {
				const keysToDelete = FILE_FIELDS.map((field) => {
					const oldKey = data?.[field];
					const newKey = payload[field];
					if (oldKey && isStorageKey(oldKey) && oldKey !== newKey) {
						return oldKey;
					}
					return null;
				}).filter((key): key is string => Boolean(key));

				if (keysToDelete.length > 0) {
					void deleteLogoKopSurat(keysToDelete);
				}
			}

			reset({ ...INITIAL_DEFAULT_VALUES, ...data });
			setStep('1');
			invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
			toast.success('Berhasil', { description: `Data berhasil ${id ? 'diupdate' : 'ditambahkan'}` });
			handleClose();
		} catch (error) {
			if (uploadToastId) toast.dismiss(uploadToastId);
			const keys = Object.keys(input) as (keyof OutputCreateSchema)[];
			const { description, fieldErrors } = getFieldErrors(error, keys);

			toast.error('Gagal', {
				description: description || `Gagal ${id ? 'mengupdate' : 'menambahkan'} data`
			});

			fieldErrors.forEach(({ key, message }) => {
				setError(key as Path<InputCreateSchema>, { message, type: 'value' });
			});
		}
	};

	const values = watch();

	const jenis = values.jenis;
	const hasFooter = jenis !== 1;
	const totalSteps = hasFooter ? 4 : 3;

	const resetValues = (jenis?: number) => {
		if (jenis === 1) {
			reset({ ...INITIAL_DEFAULT_VALUES, ...data }, { keepDirtyValues: true });
		} else {
			reset({ ...INITIAL_GARUDA_VALUES, ...data }, { keepDirtyValues: true });
		}
	};

	const canSubmit = isDirty && isValid && !isSubmitting;

	return (
		<section className='relative mx-auto max-h-full w-full max-w-6xl overflow-auto' ref={topRef}>
			<LoadingOverlay isLoading={isLoading}>Menyimpan...</LoadingOverlay>
			<form id='formCreateKopSurat' onSubmit={handleSubmit(onSubmit)}>
				<Tabs onValueChange={handleTabChange} value={step}>
					<TabsList className='bg-card sticky top-0 z-1 w-full justify-center'>
						<TabsTrigger value='1'>Identitas</TabsTrigger>
						<TabsTrigger value='2'>Bagian Atas</TabsTrigger>
						{hasFooter && <TabsTrigger value='3'>Bagian Bawah</TabsTrigger>}
						<TabsTrigger value={String(totalSteps)}>Logo</TabsTrigger>
					</TabsList>

					<TabsContent className='card form-content gap-5' value='1'>
						<StepIdentitas control={control} resetValues={resetValues} />
					</TabsContent>
					<TabsContent className='card flex max-w-full flex-col gap-4 overflow-hidden' value='2'>
						<StepBagianAtas control={control} />
					</TabsContent>
					{hasFooter && (
						<TabsContent className='card flex flex-col gap-4' value='3'>
							<StepBagianBawah control={control} />
						</TabsContent>
					)}
					<TabsContent className='card flex max-w-full flex-col gap-4' value={String(totalSteps)}>
						<StepLogo
							bottomLogo1={values.bottomLogo1}
							bottomLogo2={values.bottomLogo2}
							control={control}
							onRemoveLogo={handleRemoveLogo}
							topLogo1={values.topLogo1}
							topLogo2={values.topLogo2}
						/>
					</TabsContent>
				</Tabs>
			</form>

			<div className='bg-card mt-2 flex flex-wrap justify-center gap-4 rounded-lg border p-4 shadow-sm *:min-w-25 lg:justify-end'>
				<Popover>
					<PopoverTrigger render={<Button className='md:grow' disabled={isLoading} variant='outline' />}>
						Lihat Kop Surat
					</PopoverTrigger>
					<PopoverContent
						align='start'
						className='flex w-fit max-w-[calc(100vw-(var(--spacing)*2))] flex-row gap-0 overflow-auto p-2 after:w-1 after:shrink-0 after:content-[""]'
					>
						<div className='h-fit w-[215mm] shrink-0'>
							<PreviewKopSurat className='rounded-lg shadow-2xl' data={values} />
							{hasFooter && (
								<div className='my-6'>
									<FooterSurat className='rounded-lg shadow-2xl' data={values} />
								</div>
							)}
						</div>
					</PopoverContent>
				</Popover>
				<Button disabled={isLoading} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>

				<Button
					disabled={isLoading || Number(step) === 1}
					onClick={() => setStep(String(Number(step) - 1))}
					type='button'
					variant='outline'
				>
					Sebelumnya
				</Button>
				<Button disabled={isLoading || Number(step) === totalSteps} onClick={handleNext} type='button'>
					Selanjutnya
				</Button>

				<Button disabled={!canSubmit} form='formCreateKopSurat' type='submit'>
					{id ? 'Update' : 'Simpan'}
				</Button>
			</div>
		</section>
	);
};
