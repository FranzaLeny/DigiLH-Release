'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { type Path, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { formatTingkatPd } from '@/shared/utils/format';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	PerjalananDinasCreateSchema
} from '../../schema';
import { createPerjalananDinas, updatePerjalananDinas } from '../../service';
import type { PerjalananDinas } from '../../types';
import { TabAnggaran } from './sections/tab-anggaran';
import { TabKop } from './sections/tab-kop';
import { TabPelaksana } from './sections/tab-pelaksana';
import { TabPenandatangan } from './sections/tab-penandatangan';
import { TabPenomoran } from './sections/tab-penomoran';
import { TabTujuan } from './sections/tab-tujuan';
import { TabUmum } from './sections/tab-umum';

type StepConfig = {
	id: 'umum' | 'tujuan' | 'kop' | 'pelaksana' | 'penandatangan' | 'penomoran' | 'anggaran';
	title: string;
	fields: (keyof InputCreateSchema)[];
};

const STEPS: StepConfig[] = [
	{
		id: 'umum',
		title: 'Umum',
		fields: [
			'isLanjutan',
			'withSpd',
			'jumlahHari',
			'tahun',
			'tanggalBerangkat',
			'tanggalPulang',
			'skpdId',
			'tempatBerangkat',
			'dasar'
		]
	},
	{
		id: 'tujuan',
		title: 'Tujuan',
		fields: ['tempatTujuan', 'maksudPd', 'maksudPdLanjutan', 'tujuan']
	},
	{ id: 'pelaksana', title: 'Pelaksana', fields: ['pelaksana'] },
	{
		id: 'penandatangan',
		title: 'Penandatangan',
		fields: [
			'pegawaiTtdId',
			'namaTtd',
			'nipTtd',
			'pangkatTtd',
			'tempatTtd',
			'spdPegawaiTtdId',
			'spdNamaTtd',
			'spdNipTtd',
			'spdPangkatTtd',
			'spdTempatTtd'
		]
	},
	{
		id: 'penomoran',
		title: 'Penomoran',
		fields: [
			'tanggal',
			'penomoranId',
			'klasifikasiId',
			'noTemplate',
			'spdTanggal',
			'spdPenomoranId',
			'spdKlasifikasiId',
			'spdNoTemplate'
		]
	},
	{
		id: 'anggaran',
		title: 'Anggaran',
		fields: ['tingkatPd', 'alatAngkut', 'subBlId', 'akunId', 'kodeRekening']
	},
	{ id: 'kop', title: 'Kop Surat', fields: ['kopSuratId', 'spdKopSuratId'] }
];

export const UpsertForm = ({
	onClose,
	defaultValues,
	topRef
}: {
	onClose?: () => void;
	defaultValues?: Partial<PerjalananDinas>;
	topRef: React.RefObject<HTMLDivElement | null>;
}) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [currentStep, setCurrentStep] = useState(0);
	const [isPending, startTransition] = useTransition();

	const formControl = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(PerjalananDinasCreateSchema),
		mode: 'onTouched',
		defaultValues: { ...INITIAL_DEFAULT_VALUES, ...defaultValues }
	});

	const {
		handleSubmit,
		control,
		setValue,
		setError,
		trigger,
		watch,
		reset,
		formState: { isSubmitting, isValid, isDirty, dirtyFields }
	} = formControl;

	const canSubmit = isDirty && isValid && !isSubmitting;
	const watchedTahun = watch('tahun');
	const prevTahunRef = useRef(watchedTahun);
	useEffect(() => {
		if (prevTahunRef.current === watchedTahun) return;
		prevTahunRef.current = watchedTahun;
		setValue('penomoranId', '', { shouldValidate: true, shouldDirty: true });
		setValue('noTemplate', null, { shouldDirty: true });
		setValue('spdPenomoranId', null, { shouldValidate: true, shouldDirty: true });
		setValue('spdNoTemplate', null, { shouldDirty: true });
		setValue('subBlId', null, { shouldValidate: true, shouldDirty: true });
		setValue('akunId', null, { shouldValidate: true, shouldDirty: true });
		setValue('kodeRekening', null, { shouldValidate: true, shouldDirty: true });
	}, [watchedTahun, setValue]);

	const pelaksana0 = watch('pelaksana.0');
	const isDirtyPelaksana =
		dirtyFields?.pelaksana?.at(0)?.eselon || dirtyFields?.pelaksana?.at(0)?.pangkatGol;
	useEffect(() => {
		if (pelaksana0 && isDirtyPelaksana) {
			const tingkatPd = formatTingkatPd({
				eselon: pelaksana0.eselon,
				pangkat: pelaksana0.pangkatGol,
				jenisPegawai: pelaksana0.jenisPegawai
			});
			if (tingkatPd) {
				setValue('tingkatPd', tingkatPd, { shouldValidate: true, shouldDirty: true });
			}
		}
	}, [pelaksana0, setValue, isDirtyPelaksana]);

	const handleClose = () => {
		setCurrentStep(0);
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const goToStep = (step: number) => {
		setCurrentStep(step);
		topRef.current?.scrollIntoView({ behavior: 'smooth' });
	};

	const nextStep = () =>
		startTransition(async () => {
			const fields = STEPS[currentStep].fields;
			const isStepValid = await trigger(fields, { shouldFocus: true });
			if (isStepValid) {
				goToStep(currentStep + 1);
			}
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

	const onSubmit = async (values: OutputCreateSchema) => {
		try {
			const payload = {
				skpdId: values.skpdId,
				isLanjutan: values.isLanjutan,
				withSpd: values.withSpd,
				tingkatPd: values.tingkatPd ?? null,
				maksudPd: values.maksudPd,
				maksudPdLanjutan: values.maksudPdLanjutan ?? null,
				tahun: values.tahun,
				tanggalBerangkat: values.tanggalBerangkat,
				tanggalPulang: values.tanggalPulang,
				jumlahHari: values.jumlahHari,
				alatAngkut: values.alatAngkut,
				tempatBerangkat: values.tempatBerangkat,
				tempatTujuan: values.tempatTujuan,
				kopSuratId: values.kopSuratId ?? null,
				tanggal: values.tanggal,
				namaTtd: values.namaTtd,
				jabatanTtd: values.jabatanTtd ?? null,
				pangkatTtd: values.pangkatTtd?.trim() ? values.pangkatTtd.trim() : null,
				nipTtd: values.nipTtd?.trim() ? values.nipTtd.trim() : null,
				tempatTtd: values.tempatTtd,
				pegawaiTtdId: values.pegawaiTtdId ?? null,
				penomoranId: values.penomoranId,
				klasifikasiId: values.klasifikasiId,
				noTemplate: values.noTemplate?.trim() ? values.noTemplate.trim() : null,
				spdKopSuratId: values.spdKopSuratId ?? null,
				spdTanggal: values.spdTanggal ?? null,
				spdNamaTtd: values.spdNamaTtd ?? null,
				spdJabatanTtd: values.spdJabatanTtd ?? null,
				spdPangkatTtd: values.spdPangkatTtd?.trim() ? values.spdPangkatTtd.trim() : null,
				spdNipTtd: values.spdNipTtd?.trim() ? values.spdNipTtd.trim() : null,
				spdTempatTtd: values.spdTempatTtd ?? null,
				spdPegawaiTtdId: values.spdPegawaiTtdId ?? null,
				kodeRekening: values.kodeRekening ?? null,
				subBlId: values.subBlId ?? null,
				akunId: values.akunId ?? null,
				spdPenomoranId: values.withSpd === 1 ? (values.spdPenomoranId ?? null) : null,
				spdKlasifikasiId: values.spdKlasifikasiId ?? null,
				spdNoTemplate: values.spdNoTemplate?.trim() ? values.spdNoTemplate.trim() : null,
				dasar: values.dasar.map((d) => d.dasar),
				tujuan: values.tujuan.map((t) => t.tujuan),
				pelaksana: values.pelaksana.map((p, index) => ({
					nama: p.nama,
					nip: p.nip ?? null,
					jabatan: p.jabatan,
					tanggalLahir: p.tanggalLahir ?? null,
					jenisPegawai: p.jenisPegawai,
					unitKerja: p.unitKerja,
					pangkatGol: p.pangkatGol ?? null,
					keterangan: p.keterangan ?? null,
					isPengikut: p.isPengikut,
					pegawaiId: p.pegawaiId ?? null,
					eselon: p.eselon,
					nomorUrut: index + 1
				}))
			};
			if (defaultValues?.id) {
				await updatePerjalananDinas(defaultValues.id, payload);
			} else {
				await createPerjalananDinas(payload);
			}
			toast.success('Berhasil', { description: 'Data berhasil disimpan' });

			await invalidateQueries(QUERY_KEYS.all, {
				removeQuery: defaultValues?.id ? defaultValues.id : undefined
			});

			handleClose();
		} catch (e) {
			const keys = Object.keys(values) as (keyof OutputCreateSchema)[];
			const { description, fieldErrors } = getFieldErrors(e, keys);
			toast.error('Gagal', {
				description: description || 'Terjadi kesalahan saat menyimpan data perjalanan dinas'
			});
			fieldErrors.forEach(({ key, message }) => {
				setError(key as Path<InputCreateSchema>, { message, type: 'value' });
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
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form id='formUpsertPerjalananDinas' onSubmit={handleSubmit(onSubmit)}>
				<Tabs onValueChange={handleTabChange} value={STEPS[currentStep].id}>
					<TabsList>
						{STEPS.map((step) => (
							<TabsTrigger
								className='data-[state=active]:bg-muted-foreground/20 max-lg:border-border'
								disabled={isPending || isSubmitting}
								key={step.id}
								value={step.id}
							>
								{step.title}
							</TabsTrigger>
						))}
					</TabsList>

					<TabUmum control={control} setValue={setValue} />

					<TabTujuan control={control} />
					<TabKop control={control} />

					<TabPelaksana control={control} idPerjalananDinas={defaultValues?.id} trigger={trigger} />

					<TabPenandatangan control={control} setValue={setValue} />

					<TabPenomoran control={control} defaultValues={defaultValues} setValue={setValue} />

					<TabAnggaran control={control} setValue={setValue} />
				</Tabs>
			</form>

			<div className='form-actions grid-cols-2 not-lg:grid lg:grid-cols-4 *:lg:w-fit'>
				<Button
					className='col-start-1 row-start-2'
					disabled={isSubmitting}
					onClick={handleClose}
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

				<Button
					disabled={isSubmitting || isPending || isLastStep}
					id='next'
					key='next'
					onClick={nextStep}
					type='button'
					variant='outline-primary'
				>
					Selanjutnya
				</Button>

				<Button
					disabled={!isLastStep || !canSubmit || isPending}
					form='formUpsertPerjalananDinas'
					id='submit'
					key='submit'
					type='submit'
				>
					Simpan
				</Button>
			</div>
		</div>
	);
};
