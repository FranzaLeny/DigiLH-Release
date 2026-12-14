'use client';

import { FlaskConicalIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormBakuMutuField } from '@/features/layanan/lab-parameter/components/common/field-baku-mutu';
import { FormMetodeField } from '@/features/layanan/lab-parameter/components/common/field-metode';
import { FormParameterField } from '@/features/layanan/lab-parameter/components/common/field-parameter';
import { JENIS_RUMUS_OPTIONS } from '@/features/layanan/lab-parameter/constants';
import { useGetLabParameterDetail } from '@/features/layanan/lab-parameter/hooks';
import type {
	JenisRumusBakuMutu,
	LabBakuMutuListItem,
	LabMetodeParameterItem,
	LabParameterListItem
} from '@/features/layanan/lab-parameter/types';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { FormPegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { zodResolver } from '@/shared/utils/zod';
import {
	type InputParameterUjiModalSchema,
	type OutputParameterUjiModalSchema,
	ParameterUjiModalSchema
} from '../../schema';
import type { LabPengujianDetailInput } from '../../types';

type ParameterUjiModalProps = {
	isOpen: boolean;
	onClose: () => void;
	onSave: (item: LabPengujianDetailInput, editIndex?: number | null) => void;
	editIndex?: number | null;
	initialData?: LabPengujianDetailInput | null;
	defaultPetugasId?: string;
};

const DEFAULT_MODAL_VALUES: InputParameterUjiModalSchema = {
	parameterId: '',
	metodeId: '',
	petugasPengujiId: '',
	petugasPengujiNama: '',
	petugasPengujiNip: '',
	petugasPengujiJabatan: '',
	petugasPengujiPangkat: '',
	bakuMutuId: null,
	namaParameter: '',
	kelompokParameter: '',
	satuan: '',
	metode: '',
	hasil: '',
	bakuMutu: '',
	jenisRumus: 'linear',
	keterangan: ''
};

const BAKU_MUTU_DETAIL_CONFIG: Record<
	JenisRumusBakuMutu,
	{ label: string; placeholder: string; hasilPlaceholder: string }
> = {
	linear: {
		label: 'Baku Mutu (Batas Maksimum)',
		placeholder: 'Contoh: 3 atau 10,5',
		hasilPlaceholder: 'Contoh: 6.85 atau < 0.5'
	},
	do: {
		label: 'Baku Mutu (Batas Minimum DO)',
		placeholder: 'Contoh: 4.0 atau 4,0',
		hasilPlaceholder: 'Contoh: 5.50'
	},
	range: {
		label: 'Baku Mutu (Rentang / Range)',
		placeholder: 'Contoh: 6.0 - 9.0 atau -',
		hasilPlaceholder: 'Contoh: 7.25'
	},
	none: {
		label: 'Baku Mutu',
		placeholder: 'Contoh: Tidak berbau atau -',
		hasilPlaceholder: 'Contoh: Tidak berbau, Jernih'
	}
};

export const ParameterUjiModal = ({
	isOpen,
	onClose,
	onSave,
	editIndex,
	initialData,
	defaultPetugasId
}: ParameterUjiModalProps) => {
	const isEditMode = editIndex !== null && editIndex !== undefined;
	const { formatPangkat } = usePangkatGolongan();

	const [selectedParam, setSelectedParam] = useState<LabParameterListItem | null>(null);
	const { data: initialParamDetail } = useGetLabParameterDetail(
		isOpen && initialData?.parameterId ? initialData.parameterId : undefined
	);
	const availableMetode = useMemo(() => selectedParam?.metode ?? [], [selectedParam]);
	const availableBakuMutu = useMemo(() => selectedParam?.bakuMutu ?? [], [selectedParam]);

	const {
		control,
		handleSubmit,
		reset,
		setValue,
		getValues,
		trigger,
		formState: { isSubmitting, submitCount }
	} = useForm<InputParameterUjiModalSchema, unknown, OutputParameterUjiModalSchema>({
		resolver: zodResolver(ParameterUjiModalSchema),
		mode: 'onTouched',
		defaultValues: DEFAULT_MODAL_VALUES
	});

	const jenisRumus = useWatch({ control, name: 'jenisRumus' }) ?? 'linear';
	const fieldConfig = BAKU_MUTU_DETAIL_CONFIG[jenisRumus];

	// Sync selectedParam when editing with initialData
	useEffect(() => {
		if (isOpen && initialData && initialParamDetail) {
			setSelectedParam(initialParamDetail);
		}
	}, [isOpen, initialData, initialParamDetail]);

	// Reset / populate modal form when opened
	useEffect(() => {
		if (!isOpen) {
			setSelectedParam(null);
			return;
		}

		if (initialData) {
			reset({
				parameterId: initialData.parameterId,
				metodeId: initialData.metodeId,
				petugasPengujiId: initialData.petugasPengujiId || defaultPetugasId || '',
				petugasPengujiNama: initialData.petugasPengujiNama,
				petugasPengujiNip: initialData.petugasPengujiNip || '',
				petugasPengujiJabatan: initialData.petugasPengujiJabatan || 'Petugas Pengambil Contoh',
				petugasPengujiPangkat: initialData.petugasPengujiPangkat || '',
				bakuMutuId: initialData.bakuMutuId || null,
				namaParameter: initialData.namaParameter,
				kelompokParameter: initialData.kelompokParameter || '',
				satuan: initialData.satuan,
				metode: initialData.metode,
				hasil: initialData.hasil != null ? String(initialData.hasil) : '',
				bakuMutu: initialData.bakuMutu != null ? String(initialData.bakuMutu) : '',
				jenisRumus: (initialData.jenisRumus as JenisRumusBakuMutu) || 'linear',
				keterangan: initialData.keterangan || ''
			});
		} else {
			setSelectedParam(null);
			reset({ ...DEFAULT_MODAL_VALUES, petugasPengujiId: defaultPetugasId || '' });
		}
	}, [isOpen, initialData, defaultPetugasId, reset]);

	// When parameter is selected via FormParameterField
	const handleParameterChange = (param?: LabParameterListItem | null) => {
		setSelectedParam(param || null);
		if (!param || Array.isArray(param)) {
			setValue('parameterId', '', { shouldValidate: true });
			setValue('namaParameter', '');
			setValue('kelompokParameter', '');
			setValue('satuan', '');
			setValue('metodeId', '', { shouldValidate: true });
			setValue('metode', '');
			setValue('bakuMutuId', null);
			setValue('bakuMutu', '');
			setValue('jenisRumus', 'linear');
			return;
		}

		setValue('parameterId', param.id, { shouldValidate: true });
		setValue('namaParameter', param.namaParameter, { shouldValidate: true });
		setValue('kelompokParameter', param.kelompok || '', { shouldValidate: true });
		setValue('satuan', param.satuan, { shouldValidate: true });

		// Pre-select method: retain current if valid, otherwise select first method
		const methods = param.metode || [];
		const currentMetodeId = getValues('metodeId');
		const currentMetode = methods.find((m) => m.id === currentMetodeId);

		if (currentMetode) {
			setValue('metodeId', currentMetode.id, { shouldValidate: true });
			setValue('metode', currentMetode.namaMetode, { shouldValidate: true });
		} else if (methods.length > 0) {
			setValue('metodeId', methods[0].id, { shouldValidate: true });
			setValue('metode', methods[0].namaMetode, { shouldValidate: true });
		} else {
			setValue('metodeId', '', { shouldValidate: true });
			setValue('metode', '');
		}

		// Check if current baku mutu is still valid for this parameter
		const bakuMutuList = param.bakuMutu || [];
		const currentBakuMutuId = getValues('bakuMutuId');
		const currentBakuMutu = bakuMutuList.find((b) => b.id === currentBakuMutuId);
		if (!currentBakuMutu) {
			setValue('bakuMutuId', null);
			setValue('bakuMutu', '');
			setValue('jenisRumus', 'linear');
		}
	};

	// When metode is selected via FormMetodeField
	const handleMetodeChange = (metode?: LabMetodeParameterItem | null) => {
		if (metode) {
			setValue('metodeId', metode.id, { shouldValidate: true });
			setValue('metode', metode.namaMetode, { shouldValidate: true });
		} else {
			setValue('metodeId', '', { shouldValidate: true });
			setValue('metode', '');
		}
	};

	// When baku mutu is selected via FormBakuMutuField
	const handleBakuMutuChange = (bm?: LabBakuMutuListItem | null) => {
		if (bm) {
			setValue('bakuMutuId', bm.id);
			setValue('jenisRumus', bm.jenisRumus || 'linear', { shouldValidate: true });
			setValue('bakuMutu', bm.bakuMutu ?? '', { shouldValidate: true });
		} else {
			setValue('bakuMutuId', null);
			setValue('jenisRumus', 'linear', { shouldValidate: true });
			setValue('bakuMutu', '', { shouldValidate: true });
		}
	};

	// When petugas is selected via FormPegawaiField
	const handlePetugasChange = (peg?: PegawaiListItem | null) => {
		if (peg && !Array.isArray(peg)) {
			setValue('petugasPengujiId', peg.id, { shouldValidate: true });
			setValue('petugasPengujiNama', peg.nama, { shouldValidate: true });
			setValue('petugasPengujiNip', peg.nip || '', { shouldValidate: true });
			setValue('petugasPengujiJabatan', peg.jabatan || 'Petugas Pengambil Contoh', {
				shouldValidate: true
			});
			const formattedPangkat = formatPangkat(peg.kodePangkatGolongan) || peg.kodePangkatGolongan || '';
			setValue('petugasPengujiPangkat', formattedPangkat, { shouldValidate: true });
		} else {
			setValue('petugasPengujiId', '', { shouldValidate: true });
			setValue('petugasPengujiNama', '', { shouldValidate: true });
			setValue('petugasPengujiNip', '', { shouldValidate: true });
			setValue('petugasPengujiJabatan', '', { shouldValidate: true });
			setValue('petugasPengujiPangkat', '', { shouldValidate: true });
		}
	};

	const onFormSubmit = (data: OutputParameterUjiModalSchema) => {
		const hasil = data.hasil ? data.hasil.trim() : null;
		const bakuMutu = data.bakuMutu ? data.bakuMutu.trim() : null;

		const item: LabPengujianDetailInput = {
			parameterId: data.parameterId,
			metodeId: data.metodeId,
			petugasPengujiId: data.petugasPengujiId,
			petugasPengujiNama: data.petugasPengujiNama || 'Petugas Penguji Lab',
			petugasPengujiNip: data.petugasPengujiNip || '',
			petugasPengujiJabatan: data.petugasPengujiJabatan || 'Petugas Pengambil Contoh',
			petugasPengujiPangkat: data.petugasPengujiPangkat || '',
			bakuMutuId: data.bakuMutuId || null,
			namaParameter: data.namaParameter || 'Parameter Uji',
			kelompokParameter: data.kelompokParameter || selectedParam?.kelompok || 'AIR-KIMIA',
			satuan: data.satuan || 'mg/L',
			metode: data.metode || 'Metode Standar Laboratorium',
			hasil,
			bakuMutu,
			jenisRumus: (data.jenisRumus as JenisRumusBakuMutu) || 'linear',
			keterangan: data.keterangan || null
		};

		onSave(item, editIndex);
		toast.success(isEditMode ? 'Parameter Diperbarui' : 'Parameter Ditambahkan', {
			description: `${item.namaParameter} (${item.metode}) berhasil disimpan.`
		});
		onClose();
	};

	return (
		<Dialog modal={true} onOpenChange={(open) => !open && onClose()} open={isOpen}>
			<DialogContent className='flex max-h-[92svh] max-w-full flex-col overflow-hidden sm:max-w-2xl'>
				<DialogHeader className='border-b pb-3'>
					<DialogTitle className='flex items-center gap-2 text-lg font-bold'>
						<FlaskConicalIcon className='size-5 text-emerald-600' />
						{isEditMode ? 'Ubah Parameter Uji Laboratorium' : 'Tambah Parameter Uji Laboratorium'}
					</DialogTitle>
					<DialogDescription>
						Pilih parameter pengujian, metode analisis, baku mutu rujukan, dan petugas penguji.
					</DialogDescription>
				</DialogHeader>

				<div className='form-content p-2'>
					{/* 1. Field Parameter (Dedicated Component: FormParameterField) */}

					<FormParameterField
						control={control}
						fieldName='parameterId'
						label='Parameter Pengujian'
						onValueChange={handleParameterChange}
						placeholder='Cari dan pilih parameter yang diuji...'
						readOnly={isEditMode}
						required
					/>

					{/* 2. Metode Analisis (Dedicated Component: FormMetodeField) */}
					<FormMetodeField
						control={control}
						fieldName='metodeId'
						items={availableMetode}
						label='Metode Analisis Parameter'
						onValueChange={handleMetodeChange}
						placeholder='Pilih metode analisis...'
						required
					/>

					<FormBakuMutuField
						control={control}
						fieldName='bakuMutuId'
						items={availableBakuMutu}
						label='Baku Mutu Lingkungan Rujukan (Opsional)'
						onValueChange={handleBakuMutuChange}
						placeholder='Pilih baku mutu rujukan...'
						showClear
					/>
					<FormSelectField
						control={control}
						fieldName='jenisRumus'
						items={JENIS_RUMUS_OPTIONS}
						label='Jenis Rumus Evaluasi'
						onValueChange={() => {
							if (getValues('bakuMutu')?.trim() || submitCount > 0) {
								void trigger('bakuMutu');
							}
							if (submitCount > 0) {
								void trigger('hasil');
							}
						}}
						required
					/>
					<FormTextField
						control={control}
						description='Otomatis terisi dari Baku Mutu Rujukan atau dapat diisi manual'
						fieldName='bakuMutu'
						label={fieldConfig.label}
						placeholder={fieldConfig.placeholder}
						required
					/>
					<FormTextField
						className='col-span-1'
						control={control}
						fieldName='hasil'
						label='Hasil Pengujian'
						placeholder={fieldConfig.hasilPlaceholder}
						required
					/>
					<FormTextField
						className='col-span-1'
						control={control}
						fieldName='keterangan'
						label='Keterangan / Catatan Uji'
						placeholder='Opsional (baik, limit deteksi)...'
					/>
					{/* 4. Petugas Penguji (Dedicated Component: FormPegawaiField) */}
					<FormPegawaiField
						control={control}
						fieldName='petugasPengujiId'
						label='Petugas Penguji / PPC'
						onValueChange={handlePetugasChange}
						placeholder='Cari dan pilih petugas penguji...'
						required
					/>
				</div>

				<DialogFooter className='form-actions'>
					<Button disabled={isSubmitting} onClick={onClose} type='button' variant='outline'>
						Batal
					</Button>
					<Button
						className='gap-1.5'
						disabled={isSubmitting}
						onClick={handleSubmit(onFormSubmit)}
						type='button'
					>
						<FlaskConicalIcon className='size-4' />
						{isEditMode ? 'Simpan Perubahan' : 'Masukkan ke Tabel Pengujian'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
