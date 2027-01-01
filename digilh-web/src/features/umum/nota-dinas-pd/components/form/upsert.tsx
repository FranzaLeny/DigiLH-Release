'use client';

import { SparklesIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { type Path, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { QUERY_KEYS as PD_QUERY_KEYS } from '@/features/umum/perjalanan-dinas/constants';
import { Button } from '@/shared/components/ui/button';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors, getResponseError } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, PATHNAME, QUERY_KEYS } from '../../constants';
import {
	type InputNotaDinasSchema,
	NotaDinasPdUpsertSchema,
	type OutputNotaDinasSchema
} from '../../schema';
import {
	createNotaDinasPdApi,
	generateNotaDinasDariPdApi,
	updateNotaDinasPdApi
} from '../../service';
import type { NotaDinasPdDetail } from '../../types';
import { PilihPdDialog } from './pilih-pd-dialog';
import { TabAnggaran } from './sections/tab-anggaran';
import { TabKop } from './sections/tab-kop';
import { TabPelaksana } from './sections/tab-pelaksana';
import { TabPenandatangan } from './sections/tab-penandatangan';
import { TabPenomoran } from './sections/tab-penomoran';
import { TabSubstansi } from './sections/tab-substansi';
import { TabUmum } from './sections/tab-umum';

type StepConfig = {
	id: 'umum' | 'substansi' | 'pelaksana' | 'penandatangan' | 'penomoran' | 'anggaran' | 'kop';
	title: string;
	fields: (keyof InputNotaDinasSchema)[];
};

const STEPS: StepConfig[] = [
	{
		id: 'umum',
		title: 'Umum',
		fields: [
			'skpdId',
			'namaSkpd',
			'tahun',
			'tanggalBerangkat',
			'tanggalPulang',
			'jumlahHari',
			'tempatTujuan',
			'maksudPd',
			'keterangan',
			'dasar'
		]
	},
	{
		id: 'substansi',
		title: 'Substansi',
		fields: [
			'perihal',
			'isiRingkas',
			'tembusan',
			'tujuanSurat',
			'latarBelakangKinerja',
			'latarBelakangMasalah',
			'hasilDiharapkan'
		]
	},
	{ id: 'pelaksana', title: 'Pelaksana', fields: ['pelaksana'] },
	{
		id: 'penandatangan',
		title: 'Penandatangan',
		fields: ['pegawaiTtdId', 'namaTtd', 'nipTtd', 'pangkatTtd', 'jabatanTtd', 'tempatTtd']
	},
	{
		id: 'penomoran',
		title: 'Penomoran',
		fields: ['tanggal', 'penomoranId', 'klasifikasiId', 'noTemplate']
	},
	{
		id: 'anggaran',
		title: 'Anggaran',
		fields: [
			'subBlId',
			'akunId',
			'kodeKegiatan',
			'namaKegiatan',
			'kodeSubGiat',
			'namaSubGiat',
			'pembebananKegiatan',
			'sumberDana',
			'kodeRekening',
			'pernyataanDana'
		]
	},
	{ id: 'kop', title: 'Kop Surat', fields: ['kopSuratId'] }
];

const mapDetailToDefaultValues = (
	data?: Partial<NotaDinasPdDetail>,
	fallback?: { skpdId?: string; namaSkpd?: string; tahun?: number }
): Partial<InputNotaDinasSchema> => {
	return {
		...INITIAL_DEFAULT_VALUES,
		skpdId: data?.skpdId ?? fallback?.skpdId ?? '',
		namaSkpd: data?.namaSkpd ?? fallback?.namaSkpd ?? '',
		tahun: data?.tahun ?? fallback?.tahun ?? INITIAL_DEFAULT_VALUES.tahun,
		penomoranId: data?.penomoranId ?? '',
		klasifikasiId: data?.klasifikasiId ?? '',
		kopSuratId: data?.kopSuratId ?? null,
		tanggal: data?.tanggal ?? INITIAL_DEFAULT_VALUES.tanggal,
		noTemplate: data?.noTemplate ?? null,
		tujuanSurat:
			data?.tujuanSurat && data.tujuanSurat.length > 0
				? data.tujuanSurat.map((value) => ({ value }))
				: INITIAL_DEFAULT_VALUES.tujuanSurat,
		tembusan: data?.tembusan ?? INITIAL_DEFAULT_VALUES.tembusan,
		perihal: data?.perihal ?? null,
		isiRingkas: data?.isiRingkas ?? null,
		keterangan: data?.keterangan ?? null,
		dasar:
			data?.dasar && data.dasar.length > 0
				? data.dasar.map((value) => ({ value }))
				: INITIAL_DEFAULT_VALUES.dasar,
		kodeKegiatan: data?.kodeKegiatan ?? null,
		namaKegiatan: data?.namaKegiatan ?? null,
		kodeSubGiat: data?.kodeSubGiat ?? null,
		namaSubGiat: data?.namaSubGiat ?? null,
		latarBelakangKinerja: data?.latarBelakangKinerja ?? '',
		latarBelakangMasalah: data?.latarBelakangMasalah ?? '',
		hasilDiharapkan:
			data?.hasilDiharapkan && data.hasilDiharapkan.length > 0
				? data.hasilDiharapkan.map((value) => ({ value }))
				: INITIAL_DEFAULT_VALUES.hasilDiharapkan,
		pernyataanDana: data?.pernyataanDana ?? INITIAL_DEFAULT_VALUES.pernyataanDana,
		tanggalBerangkat: data?.tanggalBerangkat ?? INITIAL_DEFAULT_VALUES.tanggalBerangkat,
		tanggalPulang: data?.tanggalPulang ?? INITIAL_DEFAULT_VALUES.tanggalPulang,
		jumlahHari: data?.jumlahHari ?? INITIAL_DEFAULT_VALUES.jumlahHari,
		tempatTujuan: data?.tempatTujuan ?? '',
		maksudPd: data?.maksudPd ?? '',
		subBlId: data?.subBlId ?? null,
		akunId: data?.akunId ?? null,
		pembebananKegiatan: data?.pembebananKegiatan ?? null,
		sumberDana: data?.sumberDana ?? null,
		kodeRekening: data?.kodeRekening ?? null,
		tempatTtd: data?.tempatTtd ?? INITIAL_DEFAULT_VALUES.tempatTtd,
		pegawaiTtdId: data?.pegawaiTtdId ?? null,
		namaTtd: data?.namaTtd ?? null,
		jabatanTtd: data?.jabatanTtd ?? null,
		pangkatTtd: data?.pangkatTtd ?? null,
		nipTtd: data?.nipTtd ?? null,
		pelaksana:
			data?.pelaksana && data.pelaksana.length > 0
				? data.pelaksana.map((p, idx) => ({
						nomorUrut: p.nomorUrut ?? idx + 1,
						eselon: p.eselon ?? 6,
						pegawaiId: p.pegawaiId ?? null,
						nama: p.nama,
						nip: p.nip ?? null,
						pangkatGol: p.pangkatGol ?? null,
						jabatan: p.jabatan,
						unitKerja: p.unitKerja,
						tanggalLahir: p.tanggalLahir ?? null,
						jenisPegawai: p.jenisPegawai,
						keterangan: p.keterangan ?? null,
						isPengikut: p.isPengikut ?? 0
					}))
				: []
	};
};

export const UpsertForm = ({
	onClose,
	defaultValues,
	fallback,
	initialPerjalananDinasId,
	initialUseAi,
	topRef
}: {
	onClose?: () => void;
	defaultValues?: Partial<NotaDinasPdDetail>;
	fallback?: { skpdId?: string; namaSkpd?: string; tahun?: number };
	initialPerjalananDinasId?: string | null;
	initialUseAi?: boolean;
	topRef: React.RefObject<HTMLDivElement | null>;
}) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [currentStep, setCurrentStep] = useState(0);
	const [isPending, startTransition] = useTransition();
	const [pdDialogOpen, setPdDialogOpen] = useState(false);
	const [isGenerating, setIsGenerating] = useState(false);
	const [generatingWithAi, setGeneratingWithAi] = useState(Boolean(initialUseAi));
	const [linkedPerjalananDinasId, setLinkedPerjalananDinasId] = useState<string | null>(
		initialPerjalananDinasId ?? defaultValues?.perjalananDinasId ?? null
	);
	const autoGeneratedRef = useRef(false);

	const formControl = useForm<InputNotaDinasSchema, unknown, OutputNotaDinasSchema>({
		resolver: zodResolver(NotaDinasPdUpsertSchema),
		mode: 'onTouched',
		defaultValues: mapDetailToDefaultValues(defaultValues, fallback)
	});

	const {
		handleSubmit,
		control,
		setValue,
		setError,
		trigger,
		watch,
		reset,
		getValues,
		formState: { isSubmitting, isValid, isDirty }
	} = formControl;

	const watchedSkpdId = watch('skpdId');
	const prevSkpdIdRef = useRef(watchedSkpdId);
	useEffect(() => {
		if (prevSkpdIdRef.current === watchedSkpdId) return;
		prevSkpdIdRef.current = watchedSkpdId;
		setValue('penomoranId', '', { shouldValidate: true, shouldDirty: true });
		setValue('noTemplate', null, { shouldDirty: true });
	}, [watchedSkpdId, setValue]);

	const watchedTahun = watch('tahun');
	const prevTahunRef = useRef(watchedTahun);
	useEffect(() => {
		if (prevTahunRef.current === watchedTahun) return;
		prevTahunRef.current = watchedTahun;
		setValue('penomoranId', '', { shouldValidate: true, shouldDirty: true });
		setValue('noTemplate', null, { shouldDirty: true });
		setValue('subBlId', null, { shouldValidate: true, shouldDirty: true });
		setValue('akunId', null, { shouldValidate: true, shouldDirty: true });
		setValue('kodeRekening', null, { shouldValidate: true, shouldDirty: true });
		setValue('kodeKegiatan', null, { shouldValidate: true, shouldDirty: true });
		setValue('namaKegiatan', null, { shouldValidate: true, shouldDirty: true });
		setValue('kodeSubGiat', null, { shouldValidate: true, shouldDirty: true });
		setValue('namaSubGiat', null, { shouldValidate: true, shouldDirty: true });
		setValue('pembebananKegiatan', null, { shouldValidate: true, shouldDirty: true });
		setValue('sumberDana', null, { shouldValidate: true, shouldDirty: true });
	}, [watchedTahun, setValue]);

	const canSubmit = isDirty && isValid && !isSubmitting && !isGenerating;
	const handleClose = () => {
		setCurrentStep(0);
		resetFormEmpty(reset);
		if (onClose) onClose();
		else router.back();
	};

	const goToStep = (step: number) => {
		setCurrentStep(step);
		topRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	const nextStep = () =>
		startTransition(async () => {
			const isStepValid = await trigger(STEPS[currentStep].fields, { shouldFocus: true });
			if (isStepValid) goToStep(currentStep + 1);
		});

	const prevStep = () => goToStep(currentStep - 1);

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

	const handleGenerateFromPd = async (perjalananDinasId: string, gunakanAi: boolean) => {
		setIsGenerating(true);
		setGeneratingWithAi(gunakanAi);
		try {
			const s = await generateNotaDinasDariPdApi({ perjalananDinasId, gunakanAi });
			setLinkedPerjalananDinasId(s.perjalananDinasId ?? perjalananDinasId);
			const current = getValues();
			reset(
				{
					...current,
					skpdId: s.skpdId,
					namaSkpd: s.namaSkpd,
					klasifikasiId: s.klasifikasiId,
					kopSuratId: s.kopSuratId,
					tanggal: s.tanggal ?? null,
					tujuanSurat: s.tujuanSurat.map((value) => ({ value })),
					tembusan: s.tembusan,
					perihal: s.perihal,
					isiRingkas: s.isiRingkas,
					dasar: s.dasar.map((value) => ({ value })),
					kodeKegiatan: s.kodeKegiatan,
					namaKegiatan: s.namaKegiatan,
					kodeSubGiat: s.kodeSubGiat,
					namaSubGiat: s.namaSubGiat,
					latarBelakangKinerja: s.latarBelakangKinerja,
					latarBelakangMasalah: s.latarBelakangMasalah,
					hasilDiharapkan: s.hasilDiharapkan.map((value) => ({ value })),
					pernyataanDana: s.pernyataanDana,
					tanggalBerangkat: s.tanggalBerangkat,
					tanggalPulang: s.tanggalPulang,
					jumlahHari: s.jumlahHari,
					tempatTujuan: s.tempatTujuan,
					maksudPd: s.maksudPd,
					subBlId: s.subBlId,
					akunId: s.akunId,
					pembebananKegiatan: s.pembebananKegiatan,
					sumberDana: s.sumberDana,
					kodeRekening: s.kodeRekening,
					tempatTtd: s.tempatTtd,
					pegawaiTtdId: s.pegawaiTtdId,
					namaTtd: s.namaTtd,
					jabatanTtd: s.jabatanTtd,
					pangkatTtd: s.pangkatTtd,
					nipTtd: s.nipTtd,
					pelaksana: s.pelaksana.map((p, idx) => ({
						nomorUrut: p.nomorUrut ?? idx + 1,
						eselon: p.eselon ?? 6,
						pegawaiId: p.pegawaiId ?? null,
						nama: p.nama,
						nip: p.nip ?? null,
						pangkatGol: p.pangkatGol ?? null,
						jabatan: p.jabatan,
						unitKerja: p.unitKerja,
						tanggalLahir: p.tanggalLahir ?? null,
						jenisPegawai: p.jenisPegawai,
						keterangan: p.keterangan ?? null,
						isPengikut: p.isPengikut ?? 0
					}))
				},
				{ keepDefaultValues: false }
			);
			setPdDialogOpen(false);
			toast.success('Berhasil', {
				description: 'Draf Nota Dinas berhasil di-plot ke dalam form dan dapat Anda ubah.'
			});
		} catch (e) {
			const { description } = getResponseError(e);
			toast.error('Gagal', {
				description: description || 'Gagal menyusun draf dari Perjalanan Dinas'
			});
		} finally {
			setIsGenerating(false);
			setGeneratingWithAi(false);
		}
	};

	const generateFromPdRef = useRef(handleGenerateFromPd);
	generateFromPdRef.current = handleGenerateFromPd;

	useEffect(() => {
		if (!initialPerjalananDinasId || defaultValues?.id || autoGeneratedRef.current) return;
		autoGeneratedRef.current = true;
		void generateFromPdRef.current(initialPerjalananDinasId, initialUseAi ?? false);
	}, [initialPerjalananDinasId, initialUseAi, defaultValues?.id]);

	const onSubmit = async (values: OutputNotaDinasSchema) => {
		try {
			const payload = {
				perjalananDinasId: defaultValues?.id ? undefined : linkedPerjalananDinasId,
				skpdId: values.skpdId,
				namaSkpd: values.namaSkpd,
				tahun: values.tahun,
				penomoranId: values.penomoranId,
				klasifikasiId: values.klasifikasiId,
				kopSuratId: values.kopSuratId ?? null,
				tanggal: values.tanggal?.trim() ? values.tanggal.trim() : null,
				noTemplate: values.noTemplate?.trim() ? values.noTemplate.trim() : null,
				tujuanSurat: values.tujuanSurat.map((t) => t.value),
				tembusan: values.tembusan.filter(Boolean),
				perihal: values.perihal?.trim() ? values.perihal.trim() : null,
				isiRingkas: values.isiRingkas?.trim() ? values.isiRingkas.trim() : null,
				keterangan: values.keterangan?.trim() ? values.keterangan.trim() : null,
				dasar: values.dasar.map((d) => d.value),
				kodeKegiatan: values.kodeKegiatan?.trim() ? values.kodeKegiatan.trim() : null,
				namaKegiatan: values.namaKegiatan?.trim() ? values.namaKegiatan.trim() : null,
				kodeSubGiat: values.kodeSubGiat?.trim() ? values.kodeSubGiat.trim() : null,
				namaSubGiat: values.namaSubGiat?.trim() ? values.namaSubGiat.trim() : null,
				latarBelakangKinerja: values.latarBelakangKinerja,
				latarBelakangMasalah: values.latarBelakangMasalah,
				hasilDiharapkan: values.hasilDiharapkan.map((h) => h.value),
				pernyataanDana: values.pernyataanDana,
				tanggalBerangkat: values.tanggalBerangkat,
				tanggalPulang: values.tanggalPulang,
				jumlahHari: values.jumlahHari,
				tempatTujuan: values.tempatTujuan,
				maksudPd: values.maksudPd,
				subBlId: values.subBlId ?? null,
				akunId: values.akunId ?? null,
				pembebananKegiatan: values.pembebananKegiatan?.trim() ? values.pembebananKegiatan.trim() : null,
				sumberDana: values.sumberDana?.trim() ? values.sumberDana.trim() : null,
				kodeRekening: values.kodeRekening?.trim() ? values.kodeRekening.trim() : null,
				tempatTtd: values.tempatTtd,
				pegawaiTtdId: values.pegawaiTtdId ?? null,
				namaTtd: values.namaTtd?.trim() ? values.namaTtd.trim() : null,
				jabatanTtd: values.jabatanTtd?.trim() ? values.jabatanTtd.trim() : null,
				pangkatTtd: values.pangkatTtd?.trim() ? values.pangkatTtd.trim() : null,
				nipTtd: values.nipTtd?.trim() ? values.nipTtd.trim() : null,
				pelaksana: values.pelaksana.map((p, idx) => ({ ...p, nomorUrut: idx + 1 }))
			};

			const saved = defaultValues?.id
				? await updateNotaDinasPdApi(defaultValues.id, payload)
				: await createNotaDinasPdApi(payload);

			toast.success('Berhasil', { description: 'Draft Nota Dinas berhasil disimpan' });
			await invalidateQueries(QUERY_KEYS.all, {
				removeQuery: defaultValues?.id ? defaultValues.id : undefined
			});
			if (!defaultValues?.id && linkedPerjalananDinasId) {
				await invalidateQueries(PD_QUERY_KEYS.all);
			}

			setCurrentStep(0);
			resetFormEmpty(reset);
			if (onClose) {
				onClose();
			} else {
				router.push(`${PATHNAME}/${saved.id}/view` as never);
			}
		} catch (e) {
			const keys = Object.keys(values) as (keyof OutputNotaDinasSchema)[];
			const { description, fieldErrors } = getFieldErrors(e, keys);
			toast.error('Gagal', {
				description: description || 'Terjadi kesalahan saat menyimpan Nota Dinas PD'
			});
			fieldErrors.forEach(({ key, message }) => {
				setError(key as Path<InputNotaDinasSchema>, { message, type: 'value' });
			});

			if (fieldErrors.length > 0) {
				const step = STEPS.findIndex(({ fields }) =>
					fields.some((v) => fieldErrors.some((fe) => fe.key === v))
				);
				if (step !== -1) goToStep(step);
			}
		}
	};

	const isLastStep = currentStep === STEPS.length - 1;

	return (
		<div className='relative'>
			<LoadingOverlay isLoading={isSubmitting || isGenerating}>
				{isGenerating
					? generatingWithAi
						? 'Menyusun draf dengan AI...'
						: 'Menyusun draf...'
					: 'Menyimpan...'}
			</LoadingOverlay>

			{!defaultValues?.id ? (
				<div className='mb-3 flex justify-end'>
					<Button
						disabled={isSubmitting || isGenerating}
						onClick={() => setPdDialogOpen(true)}
						size='sm'
						type='button'
						variant='outline'
					>
						<SparklesIcon />
						Isi dari Perjalanan Dinas (AI)
					</Button>
				</div>
			) : null}

			<form id='formUpsertNotaDinasPd' onSubmit={handleSubmit(onSubmit)}>
				<Tabs onValueChange={handleTabChange} value={STEPS[currentStep].id}>
					<TabsList>
						{STEPS.map((step) => (
							<TabsTrigger
								disabled={isPending || isSubmitting || isGenerating}
								key={step.id}
								value={step.id}
							>
								{step.title}
							</TabsTrigger>
						))}
					</TabsList>

					<TabUmum control={control} setValue={setValue} />
					<TabSubstansi control={control} />
					<TabPelaksana control={control} />
					<TabPenandatangan control={control} setValue={setValue} />
					<TabPenomoran control={control} defaultValues={defaultValues} setValue={setValue} />
					<TabAnggaran control={control} setValue={setValue} />
					<TabKop control={control} />
				</Tabs>
			</form>

			<div className='form-actions grid-cols-2 not-lg:grid lg:grid-cols-4 *:lg:w-fit'>
				<Button
					className='col-start-1 row-start-2'
					disabled={isSubmitting || isGenerating}
					onClick={handleClose}
					type='button'
					variant='destructive'
				>
					Batal &amp; Kembali
				</Button>
				<Button
					disabled={isSubmitting || isGenerating || isPending || currentStep === 0}
					onClick={prevStep}
					type='button'
					variant='outline'
				>
					Sebelumnya
				</Button>
				<Button
					disabled={isSubmitting || isGenerating || isPending || isLastStep}
					onClick={nextStep}
					type='button'
					variant='outline-primary'
				>
					Selanjutnya
				</Button>
				<Button
					disabled={!isLastStep || !canSubmit || isPending}
					form='formUpsertNotaDinasPd'
					type='submit'
				>
					Simpan
				</Button>
			</div>

			<PilihPdDialog
				isPending={isGenerating}
				onConfirm={handleGenerateFromPd}
				onOpenChange={setPdDialogOpen}
				open={pdDialogOpen}
			/>
		</div>
	);
};
