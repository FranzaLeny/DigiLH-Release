'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { FormPangkatField } from '@/features/umum/pangkat-golongan/components/common/field-pangkat';
import { FormPegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import { ITEMS_JENIS_ESELON, ITEMS_JENIS_PEGAWAI } from '@/features/umum/pegawai/constants';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { FormBooleanField } from '@/shared/components/field/boolean';
import { FormDateField } from '@/shared/components/field/date';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { TextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { formatTingkatPd } from '@/shared/utils/format';
import { zodResolver } from '@/shared/utils/zod';
import {
	createPelaksanaSchema,
	DUPLICATE_PEGAWAI_MESSAGE,
	type InputCreateSchema,
	type PelaksanaFormInput,
	type PelaksanaFormOutput
} from '../../schema';

type DasarTujuanModalProps = {
	isOpen: boolean;
	onClose: () => void;
	onAdd: (value: string) => void;
	title: string;
	label: string;
	defaultValues?: { value: string; index: number; id: string };
	onEdit: (index: number, value: { value: string }) => void;
};

export const DasarTujuanModal = ({
	isOpen,
	onClose,
	onAdd,
	title,
	label,
	defaultValues,
	onEdit
}: DasarTujuanModalProps) => {
	const [value, setValue] = useState('');
	const [error, setError] = useState<boolean>(false);

	const handleAdd = () => {
		if (value.trim()) {
			if (defaultValues?.id) {
				onEdit(defaultValues.index, { value: value.trim() });
			} else {
				onAdd(value.trim());
			}
			setValue('');
			setError(false);
			onClose();
		} else {
			setError(true);
		}
	};
	useEffect(() => {
		if (defaultValues?.value) {
			setValue(defaultValues.value);
		} else {
			setValue('');
		}
	}, [defaultValues?.value]);

	return (
		<Dialog onOpenChange={onClose} open={isOpen}>
			<DialogContent aria-describedby={undefined} className='max-h-[90svh]'>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
				</DialogHeader>
				<div>
					<TextareaField
						errorMessage={error ? 'Wajib diisi' : undefined}
						invalid={error}
						label={label}
						onValueChange={(val) => {
							setValue(val);
							if (val.trim()) setError(false);
						}}
						placeholder={`Masukkan ${label}...`}
						required
						value={value || ''}
					/>
				</div>
				<DialogFooter className='py-0'>
					<Button onClick={onClose} type='button' variant='outline'>
						Batal
					</Button>
					<Button onClick={handleAdd} type='button'>
						{defaultValues?.id ? 'Ubah' : 'Tambah'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

type PelaksanaInput = InputCreateSchema['pelaksana'][number];

type PelaksanaModalProps = {
	isOpen: boolean;
	onClose: () => void;
	onAdd: (data: PelaksanaInput) => void;
	defaultValues?: { index?: number; value: Partial<PelaksanaInput> };
	onEdit: (index: number, value: PelaksanaInput) => void;
	isEdit: boolean;
	excludedPegawaiIds?: string[];
};

export const PelaksanaModal = (props: PelaksanaModalProps) => {
	const { isOpen, onClose, onAdd, defaultValues, onEdit, isEdit, excludedPegawaiIds = [] } = props;
	const excludedPegawaiIdSet = useMemo(() => new Set(excludedPegawaiIds), [excludedPegawaiIds]);
	const pelaksanaSchema = useMemo(
		() => createPelaksanaSchema(excludedPegawaiIds),
		[excludedPegawaiIds]
	);
	const filterPegawai = useCallback(
		(pegawai: PegawaiListItem) => !excludedPegawaiIdSet.has(pegawai.id),
		[excludedPegawaiIdSet]
	);

	const {
		control,
		handleSubmit,
		reset,
		setError,
		setValue,
		watch,
		formState: { isValid, isDirty },
		trigger
	} = useForm<PelaksanaFormInput, unknown, PelaksanaFormOutput>({
		resolver: zodResolver(pelaksanaSchema),
		mode: 'onTouched'
	});

	const canSubmit = isDirty && isValid;

	const validateAll = () => {
		trigger(
			[
				'nama',
				'nip',
				'jabatan',
				'jenisPegawai',
				'unitKerja',
				'tanggalLahir',
				'pangkatGol',
				'keterangan',
				'isPengikut',
				'pegawaiId',
				'nomorUrut',
				'eselon'
			],
			{ shouldFocus: true }
		);
	};

	const handlePegawaiChange = (pegawai?: PegawaiListItem | null) => {
		if (pegawai?.id) {
			const no = defaultValues?.value?.nomorUrut ?? (excludedPegawaiIds?.length || 0) + 1;
			setValue('nomorUrut', no, { shouldValidate: true });
			setValue('nama', pegawai.nama, { shouldValidate: true });
			if (pegawai.eselon) {
				setValue('eselon', pegawai.eselon, { shouldValidate: true });
			}
			setValue('nip', pegawai.nip || null, { shouldValidate: true });
			setValue('jabatan', pegawai.jabatan || '', { shouldValidate: true });
			setValue('jenisPegawai', pegawai.jenisPegawai || 'NON_ASN', { shouldValidate: true });
			setValue('unitKerja', pegawai.namaSkpd || '', { shouldValidate: true });
			setValue('tanggalLahir', pegawai.tanggalLahir || null, { shouldValidate: true });
			setValue('pegawaiId', pegawai.id || null, { shouldValidate: true });
			setValue('pangkatGol', pegawai.kodePangkatGolongan || null, { shouldValidate: true });
		} else {
			setValue('pegawaiId', null, { shouldValidate: true });
			setValue('nama', '', { shouldValidate: true });
			setValue('nip', null, { shouldValidate: true });
			setValue('jabatan', '', { shouldValidate: true });
			setValue('jenisPegawai', 'PNS', { shouldValidate: true });
			setValue('unitKerja', '', { shouldValidate: true });
			setValue('tanggalLahir', null, { shouldValidate: true });
			setValue('pangkatGol', null, { shouldValidate: true });
			setValue('eselon', 6, { shouldValidate: true });
			setValue('keterangan', 'Non Eselon', { shouldValidate: true });
		}
		validateAll();
	};

	const onSubmit = (data: PelaksanaInput) => {
		if (data.pegawaiId && excludedPegawaiIdSet.has(data.pegawaiId)) {
			setError('pegawaiId', { message: DUPLICATE_PEGAWAI_MESSAGE, type: 'value' });
			return;
		}
		if (isEdit) {
			onEdit(defaultValues?.index ?? 0, data);
		} else {
			onAdd(data);
		}
		reset();
		onClose();
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: <reset>
	useEffect(() => {
		if (isOpen) {
			reset(
				{
					eselon: 6,
					keterangan: 'Non Eselon',
					jabatan: 'Pelaksana',
					jenisPegawai: 'PNS',
					pegawaiId: null,
					pangkatGol: null,
					nip: null,
					nomorUrut: 0,
					nama: '',
					tanggalLahir: null,
					unitKerja: '',

					isPengikut: defaultValues?.index ? 1 : 0,
					...defaultValues?.value
				},
				{ keepErrors: false }
			);
		}
	}, [isOpen, defaultValues, isEdit]);

	useEffect(() => {
		if (
			isOpen &&
			isEdit &&
			defaultValues?.value?.pegawaiId &&
			excludedPegawaiIdSet.has(defaultValues.value.pegawaiId)
		) {
			void trigger('pegawaiId');
		}
	}, [isOpen, isEdit, defaultValues?.value?.pegawaiId, excludedPegawaiIdSet, trigger]);

	const handleOpenChange = (open: boolean) => {
		if (!open) {
			reset({}, { keepErrors: false });
			onClose();
		}
	};

	const [jenisPegawai, pangkat, eselon] = watch(['jenisPegawai', 'pangkatGol', 'eselon']);

	useEffect(() => {
		if (jenisPegawai && pangkat && eselon) {
			const keterangan = formatTingkatPd({ eselon, pangkat, jenisPegawai, isKeterangan: true });
			setValue('keterangan', keterangan, { shouldValidate: true });
		}
	}, [eselon, pangkat, setValue, jenisPegawai]);

	return (
		<Dialog modal={true} onOpenChange={handleOpenChange} open={isOpen}>
			<DialogContent
				aria-describedby={undefined}
				className='flex max-h-[calc(95svh)] max-w-full flex-col overflow-hidden p-3 sm:max-w-4xl'
			>
				<DialogHeader className='flex-none p-3 py-0'>
					<DialogTitle className='text-lg font-bold'>
						{isEdit ? 'Ubah Pelaksana' : 'Tambah Pelaksana'}
					</DialogTitle>
				</DialogHeader>
				<div className='flex max-h-full max-w-full grow flex-wrap gap-4 overflow-auto overscroll-contain p-3 *:min-w-2xs *:flex-1 *:first:min-w-full'>
					<FormPegawaiField
						control={control}
						fieldName='pegawaiId'
						filter={filterPegawai}
						label='Pilih Pegawai'
						onValueChange={handlePegawaiChange}
					/>
					<FormTextField control={control} fieldName='nama' label='Nama' required />
					<FormTextField control={control} fieldName='nip' label='NIP' />
					<FormTextField control={control} fieldName='jabatan' label='Jabatan' required />
					<FormSelectField
						control={control}
						fieldName='jenisPegawai'
						items={ITEMS_JENIS_PEGAWAI}
						label='Jenis Pegawai'
						required
					/>

					<FormTextField control={control} fieldName='unitKerja' label='Unit Kerja' required />
					<FormPangkatField control={control} fieldName='pangkatGol' label='Pangkat/Gol' />
					<FormDateField control={control} fieldName='tanggalLahir' label='Tanggal Lahir' required />
					<FormBooleanField
						control={control}
						fieldName='isPengikut'
						label='Sebagai Pengikut?'
						required
						type='number'
					/>
					<FormTextField
						control={control}
						description='Masukkan Tinkat Perjalanan Dinas'
						fieldName='keterangan'
						label='Keterangan'
						name='pd_pengikut_keterangan'
						required
					/>
					<FormSelectField
						className='@lg:min-w-3xs'
						control={control}
						fieldName='eselon'
						items={ITEMS_JENIS_ESELON}
						label='Eselon'
						type='number'
					/>
				</div>
				<DialogFooter className='flex-none p-3 py-0'>
					<Button onClick={() => handleOpenChange(false)} type='button' variant='outline'>
						Tutup
					</Button>
					<Button disabled={!canSubmit} onClick={handleSubmit(onSubmit)} type='button'>
						{isEdit ? 'Ubah' : 'Tambah'}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
