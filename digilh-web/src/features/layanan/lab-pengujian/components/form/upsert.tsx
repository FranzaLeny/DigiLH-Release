'use client';

import { SaveIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type RefObject, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useFormDraft } from '@/shared/hooks/use-form-draft';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { formatPlainDate } from '@/shared/utils/date';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, PATHNAME, QUERY_KEYS } from '../../constants';
import { type InputCreateSchema, LabPengujianCreateSchema } from '../../schema';
import { createPengujian, updatePengujian } from '../../service';
import type { LabPengujianCreateInput, LabPengujianDetailData } from '../../types';
import { TabEvaluasi } from './sections/tab-evaluasi';
import { TabParameter } from './sections/tab-parameter';
import { TabPenomoranPenandatangan } from './sections/tab-penomoran-penandatangan';
import { TabSampling } from './sections/tab-sampling';

const STEPS = [
	{
		id: 'sampling',
		title: '1. Sampling & Lokasi',
		fields: [
			'titikPantauId',
			'namaLokasi',
			'alamatLokasi',
			'latitude',
			'longitude',
			'tanggalSampling',
			'suhuUdara',
			'kondisiCuaca',
			'jenisContoh',
			'kondisiContoh',
			'metodeSampling',
			'persyaratanKesesuaian',
			'metodePengujian'
		] as (keyof InputCreateSchema)[]
	},
	{
		id: 'parameter',
		title: '2. Parameter Pengujian',
		fields: ['detail'] as (keyof InputCreateSchema)[]
	},
	{
		id: 'evaluasi',
		title: '3. Evaluasi & Kesimpulan',
		fields: ['catatanLapangan', 'kesimpulan'] as (keyof InputCreateSchema)[]
	},
	{
		id: 'penomoran-penandatangan',
		title: '4. Penomoran & Penandatangan',
		fields: [
			'tanggal',
			'penomoranId',
			'klasifikasiId',
			'nomorTemplate',
			'kopSuratId',
			'permohonanId',
			'tempatTtd',
			'penandatangan1Id',
			'penandatangan1Nama',
			'penandatangan1Nip',
			'penandatangan1Jabatan',
			'penandatangan1Pangkat',
			'penandatangan2Id',
			'penandatangan2Nama',
			'penandatangan2Nip',
			'penandatangan2Jabatan',
			'penandatangan2Pangkat'
		] as (keyof InputCreateSchema)[]
	}
] as const;

type UpsertFormProps = {
	defaultValues?: LabPengujianDetailData;
	canCreate?: boolean;
	canUpdate?: boolean;
	isLoading?: boolean;
	onClose?: () => void;
	topRef?: RefObject<HTMLDivElement | null>;
};

export const UpsertForm = ({
	defaultValues,
	canCreate = false,
	canUpdate = false,
	isLoading = false,
	onClose,
	topRef
}: UpsertFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const isEdit = Boolean(defaultValues?.id);
	const internalTopRef = useRef<HTMLDivElement | null>(null);
	const scrollRef = topRef || internalTopRef;

	const [currentStep, setCurrentStep] = useState(0);
	const [isPending, startTransition] = useTransition();

	const initialValues = useMemo<InputCreateSchema>(() => {
		if (!defaultValues) {
			return INITIAL_DEFAULT_VALUES;
		}

		const detailRows =
			defaultValues.detail ||
			(defaultValues as unknown as { detailList?: LabPengujianDetailData['detail'] }).detailList ||
			[];

		return {
			penomoranId: defaultValues.penomoranId ?? '',
			klasifikasiId: defaultValues.klasifikasiId ?? null,
			nomorTemplate: defaultValues.nomorTemplate ?? null,
			permohonanId: defaultValues.permohonanId ?? null,
			titikPantauId: defaultValues.titikPantauId || undefined,
			kopSuratId: defaultValues.kopSuratId ?? '',
			namaLokasi:
				defaultValues.namaLokasi ??
				(defaultValues as unknown as { lokasiNama?: string }).lokasiNama ??
				'',
			alamatLokasi:
				defaultValues.alamatLokasi ??
				(defaultValues as unknown as { lokasiAlamat?: string }).lokasiAlamat ??
				'',
			latitude:
				defaultValues.latitude ??
				(defaultValues as unknown as { lokasiLatitude?: string }).lokasiLatitude ??
				null,
			longitude:
				defaultValues.longitude ??
				(defaultValues as unknown as { lokasiLongitude?: string }).lokasiLongitude ??
				null,
			tanggal: defaultValues.tanggal
				? defaultValues.tanggal.slice(0, 10)
				: formatPlainDate(new Date()),
			tanggalSampling: defaultValues.tanggalSampling
				? defaultValues.tanggalSampling.slice(0, 10)
				: formatPlainDate(new Date()),
			jenisContoh: defaultValues.jenisContoh ?? '',
			kondisiContoh: defaultValues.kondisiContoh ?? 'dikemas dalam Wadah Plastik',
			metodeSampling: defaultValues.metodeSampling ?? 'Sesaat (Grab Sampel)',
			persyaratanKesesuaian: defaultValues.persyaratanKesesuaian ?? null,
			metodePengujian: defaultValues.metodePengujian ?? null,
			tempatTtd: defaultValues.tempatTtd ?? 'Lewoleba',
			suhuUdara: defaultValues.suhuUdara ?? '28.0',
			kondisiCuaca: defaultValues.kondisiCuaca ?? 'Cerah',
			penandatangan1Id: defaultValues.penandatangan1Id ?? '',
			penandatangan2Id: defaultValues.penandatangan2Id ?? '',
			penandatangan1Nama: defaultValues.penandatangan1Nama ?? '',
			penandatangan1Nip: defaultValues.penandatangan1Nip ?? '',
			penandatangan1Jabatan:
				defaultValues.penandatangan1Jabatan ?? 'Kepala UPTD Laboratorium Lingkungan',
			penandatangan1Pangkat: defaultValues.penandatangan1Pangkat ?? '',
			penandatangan2Nama: defaultValues.penandatangan2Nama ?? '',
			penandatangan2Nip: defaultValues.penandatangan2Nip ?? '',
			penandatangan2Jabatan: defaultValues.penandatangan2Jabatan ?? 'Kepala Dinas Lingkungan Hidup',
			penandatangan2Pangkat: defaultValues.penandatangan2Pangkat ?? '',
			catatanLapangan: defaultValues.catatanLapangan ?? '',
			kesimpulan:
				defaultValues.kesimpulan ??
				'Berdasarkan hasil pengujian laboratorium dan evaluasi Indeks Pencemaran (Kepmen LH No. 115 Tahun 2003), kualitas air memenuhi standar baku mutu lingkungan.',
			detail: detailRows.map((d) => ({
				parameterId: d.parameterId,
				metodeId: d.metodeId,
				petugasPengujiId: d.petugasPengujiId,
				petugasPengujiNama: d.petugasPengujiNama,
				petugasPengujiNip: d.petugasPengujiNip,
				petugasPengujiJabatan: d.petugasPengujiJabatan,
				petugasPengujiPangkat: d.petugasPengujiPangkat,
				bakuMutuId: d.bakuMutuId ?? null,
				namaParameter:
					d.namaParameter ||
					(d as unknown as { namaParameterSnapshot?: string }).namaParameterSnapshot ||
					'',
				kelompokParameter:
					d.kelompokParameter ||
					(d as unknown as { kelompokParameterSnapshot?: string }).kelompokParameterSnapshot ||
					'AIR-KIMIA',
				satuan: d.satuan || (d as unknown as { satuanSnapshot?: string }).satuanSnapshot || '',
				metode:
					d.metode || (d as unknown as { metodeAnalisisSnapshot?: string }).metodeAnalisisSnapshot || '',
				hasil: d.hasil !== null && d.hasil !== '' ? String(d.hasil) : null,
				bakuMutu: d.bakuMutu !== null && d.bakuMutu !== '' ? String(d.bakuMutu) : null,
				jenisRumus: d.jenisRumus ?? 'linear',
				keterangan: d.keterangan ?? null
			}))
		};
	}, [defaultValues]);

	const methods = useForm<InputCreateSchema>({
		resolver: zodResolver(LabPengujianCreateSchema),
		defaultValues: initialValues,
		mode: 'onTouched'
	});

	const {
		control,
		handleSubmit,
		setValue,
		setError,
		trigger,
		reset,
		watch,
		formState: { isSubmitting, isDirty }
	} = methods;

	const { clearDraft } = useFormDraft<InputCreateSchema>({
		storageKey: 'draft_lab_pengujian_create_v3',
		isDirty,
		values: watch(),
		reset: (val) => reset(val),
		enabled: !isEdit
	});

	useEffect(() => {
		if (defaultValues) {
			reset(initialValues);
		}
	}, [defaultValues, initialValues, reset]);

	const handleClose = () => {
		clearDraft();
		setCurrentStep(0);
		resetFormEmpty(reset);
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const goToStep = (step: number) => {
		setCurrentStep(step);
		scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	const nextStep = () =>
		startTransition(async () => {
			const fields = STEPS[currentStep].fields;
			const isStepValid = await trigger(fields, { shouldFocus: true, shouldTouch: true });
			if (isStepValid) {
				goToStep(currentStep + 1);
			}
		});

	const prevStep = () => goToStep(currentStep - 1);

	const handleTabChange = (value: string | number | null) => {
		if (!value) return;
		const strValue = String(value);
		startTransition(async () => {
			for await (const [index, step] of STEPS.entries()) {
				const isTarget = step.id === strValue;
				const isNext = index >= currentStep;
				if (isNext && !isTarget) {
					const isStepValid = await trigger(STEPS[index].fields, {
						shouldFocus: true,
						shouldTouch: true
					});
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

	const onSubmit: SubmitHandler<InputCreateSchema> = async (formData) => {
		if (!formData.detail || formData.detail.length === 0) {
			toast.error('Gagal', {
				description: 'Minimal harus ada 1 parameter uji laboratorium yang dicatat.'
			});
			goToStep(1);
			return;
		}

		// Sanitized payload: titikPantauId is string or undefined (never null)
		const payload: LabPengujianCreateInput = {
			penomoranId: formData.penomoranId,
			klasifikasiId: formData.klasifikasiId || null,
			nomorTemplate: formData.nomorTemplate?.trim() ? formData.nomorTemplate.trim() : null,
			permohonanId: formData.permohonanId || null,
			titikPantauId: formData.titikPantauId ? formData.titikPantauId : undefined,
			kopSuratId: formData.kopSuratId,
			namaLokasi: formData.namaLokasi,
			alamatLokasi: formData.alamatLokasi || null,
			latitude: formData.latitude || null,
			longitude: formData.longitude || null,
			tanggal: formData.tanggal,
			tanggalSampling: formData.tanggalSampling,
			jenisContoh: formData.jenisContoh,
			kondisiContoh: formData.kondisiContoh,
			metodeSampling: formData.metodeSampling,
			persyaratanKesesuaian: formData.persyaratanKesesuaian || null,
			metodePengujian: formData.metodePengujian || null,
			tempatTtd: formData.tempatTtd,
			suhuUdara: formData.suhuUdara || null,
			kondisiCuaca: formData.kondisiCuaca || null,
			penandatangan1Id: formData.penandatangan1Id,
			penandatangan2Id: formData.penandatangan2Id,
			penandatangan1Nama: formData.penandatangan1Nama,
			penandatangan1Nip: formData.penandatangan1Nip,
			penandatangan1Jabatan: formData.penandatangan1Jabatan,
			penandatangan1Pangkat: formData.penandatangan1Pangkat,
			penandatangan2Nama: formData.penandatangan2Nama,
			penandatangan2Nip: formData.penandatangan2Nip,
			penandatangan2Jabatan: formData.penandatangan2Jabatan,
			penandatangan2Pangkat: formData.penandatangan2Pangkat,
			catatanLapangan: formData.catatanLapangan || null,
			kesimpulan: formData.kesimpulan,
			detail: formData.detail.map((item) => ({
				parameterId: item.parameterId,
				metodeId: item.metodeId,
				petugasPengujiId: item.petugasPengujiId,
				petugasPengujiNama: item.petugasPengujiNama,
				petugasPengujiNip: item.petugasPengujiNip,
				petugasPengujiJabatan: item.petugasPengujiJabatan,
				petugasPengujiPangkat: item.petugasPengujiPangkat,
				bakuMutuId: item.bakuMutuId || null,
				namaParameter: item.namaParameter,
				kelompokParameter: item.kelompokParameter,
				satuan: item.satuan,
				metode: item.metode,
				hasil: item.hasil ? String(item.hasil).trim() : null,
				bakuMutu: item.bakuMutu ? String(item.bakuMutu).trim() : null,
				jenisRumus: item.jenisRumus || 'linear',
				keterangan: item.keterangan || null
			}))
		};

		const action =
			isEdit && defaultValues?.id
				? () => updatePengujian(defaultValues.id, payload)
				: () => createPengujian(payload);

		await action()
			.then(async () => {
				clearDraft();
				await invalidateQueries(QUERY_KEYS.all);
				toast.success('Berhasil', {
					description: `Berhasil ${isEdit ? 'memperbarui' : 'membuat'} laporan pengujian.`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof InputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan sistem' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});

				if (fieldErrors.length > 0) {
					const step = STEPS.findIndex(({ fields }) =>
						fields.some((v) => fieldErrors.some((fe) => fe.key === v))
					);
					if (step !== -1) goToStep(step);
				}
			});
	};

	const isLastStep = currentStep === STEPS.length - 1;
	const disabled = isLoading || isSubmitting || (!canCreate && !canUpdate);

	return (
		<>
			<LoadingOverlay isLoading={isLoading || isSubmitting} />
			<Tabs onValueChange={handleTabChange} render={<section />} value={STEPS[currentStep].id}>
				<TabsList className='sticky top-13 z-1 mx-auto size-fit *:backdrop-blur-2xl'>
					{STEPS.map((step, i) => (
						<TabsTrigger
							className='backdrop-blur-2xl not-sm:size-9 not-sm:min-w-fit! not-sm:px-0!'
							disabled={isPending || isSubmitting}
							key={step.id}
							value={step.id}
						>
							<div className='not-md:hidden'>{step.title}</div>
							<div className='md:hidden'>{i + 1}</div>
						</TabsTrigger>
					))}
				</TabsList>
				<form
					id='formUpsertPengujian'
					onSubmit={handleSubmit(onSubmit, (errors) => {
						const errorKeys = Object.keys(errors) as (keyof InputCreateSchema)[];
						const step = STEPS.findIndex(({ fields }) => fields.some((v) => errorKeys.includes(v)));
						if (step !== -1) goToStep(step);
						toast.error('Validasi Gagal', {
							description: 'Mohon periksa kembali isian yang belum lengkap atau tidak valid.'
						});
					})}
				>
					<TabSampling control={control} disabled={disabled} setValue={setValue} />
					<TabParameter control={control} disabled={disabled} setValue={setValue} />
					<TabEvaluasi control={control} disabled={disabled} />
					<TabPenomoranPenandatangan
						control={control}
						defaultValues={defaultValues}
						disabled={disabled}
						setValue={setValue}
					/>
				</form>
			</Tabs>
			<div className='sticky bottom-0 z-10 my-1 flex min-h-fit max-w-full min-w-fit flex-wrap justify-center gap-2 overflow-auto p-2 backdrop-blur'>
				<Button
					className='col-start-1 row-start-2 lg:row-start-1'
					disabled={isSubmitting}
					onClick={handleClose}
					type='button'
					variant='destructive'
				>
					Batal
				</Button>
				<Button
					disabled={isSubmitting || isPending || currentStep === 0}
					onClick={prevStep}
					type='button'
					variant='outline'
				>
					Sebelumnya
				</Button>
				{!isLastStep && (
					<Button
						disabled={isSubmitting || isPending}
						id='next'
						key='next'
						onClick={nextStep}
						type='button'
						variant='outline'
					>
						Selanjutnya
					</Button>
				)}

				{(canCreate || canUpdate) && (
					<Button
						className={`gap-1.5 ${isLastStep ? 'col-start-2 lg:col-start-4' : ''}`}
						disabled={disabled || isPending}
						form='formUpsertPengujian'
						id='submit'
						key='submit'
						type='submit'
					>
						<SaveIcon className='size-4' />
						{isEdit ? 'Ubah' : 'Simpan'}
					</Button>
				)}
			</div>
		</>
	);
};

// Aliases for compatibility
export const PengujianUpsertForm = UpsertForm;
