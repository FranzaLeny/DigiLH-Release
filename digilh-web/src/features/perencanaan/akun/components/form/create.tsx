'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormFlagAkun } from '@/features/perencanaan/akun/components/common/flag-akun';
import { BooleanField } from '@/shared/components/field/boolean';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import {
	FLAG_FIELDS,
	INITIAL_DEFAULT_VALUES,
	JENIS_AKUN,
	JENIS_AKUN_BELANJA,
	QUERY_KEYS
} from '../../constants';
import {
	AkunPerencanaanCreateSchema,
	type InputCreateSchema,
	type OutputCreateSchema
} from '../../schema';
import { createAkunPerencanaan } from '../../service';
import type { AkunPerencanaanListItem } from '../../types';
import { FormAkunField } from '../common/field-akun';
import { FieldJenisAkun, type JenisAkunOption } from '../common/jenis-akun';

type CreateFormProps = { onClose?: () => void };

const jenisAkunKeys = JENIS_AKUN.map((v) => v.name);
const jenisAkunBelanjaKeys = JENIS_AKUN_BELANJA.map((v) => v.name);

export const CreateForm = ({ onClose }: CreateFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const [isParent, setIsParent] = useState(false);

	const methods = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(AkunPerencanaanCreateSchema),
		mode: 'onTouched',
		defaultValues: INITIAL_DEFAULT_VALUES
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		setValue,
		watch,
		formState: { isSubmitting, isValid, errors, isDirty }
	} = methods;

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		await createAkunPerencanaan(data)
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all);
				toast.success('Berhasil', { description: 'Data akun berhasil ditambahkan' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof OutputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof OutputCreateSchema, { message, type: 'value' });
				});
			});
	};

	const parentId = watch('parentId');

	// biome-ignore lint/correctness/useExhaustiveDependencies: <setValue is not a dependency>
	useEffect(() => {
		if (isParent) {
			setValue('parentId', null, { shouldValidate: true });
			setValue('level', 1, { shouldValidate: true });
			setValue('kodeAkun', '', { shouldValidate: true });
		}
	}, [isParent]);

	const handleParentChange = (parent: AkunPerencanaanListItem | null) => {
		if (parent?.kodeAkun) {
			setValue('kodeAkun', `${parent.kodeAkun}.xx`, { shouldValidate: true });
			const level = parent.kodeAkun.split('.').length + 1;
			setValue('level', level, { shouldValidate: true });
		}
	};

	const isKodeDisabled = !isParent && !parentId;
	const [tahun, isBl, setKabKota, setPerjadin] = watch([
		'tahun',
		'isBl',
		'setKabKota',
		'setPerjadin'
	]);
	const jenisAkunValues = watch(jenisAkunKeys);

	const jenisAkun = useMemo(() => {
		const idx = jenisAkunValues?.indexOf(1);
		return idx !== -1 ? JENIS_AKUN?.[idx] : null;
	}, [jenisAkunValues]);

	const handleJenisAkunChange = (jenisAkun: JenisAkunOption | null) => {
		let isBelanja = false;
		jenisAkunKeys.forEach((key) => {
			const isJenis = key === jenisAkun?.name;
			setValue(key, isJenis ? 1 : 0, { shouldValidate: true });
			if (key === 'isBl') {
				isBelanja = isJenis;
			}
		});
		if (!isBelanja) {
			jenisAkunBelanjaKeys.forEach((key) => {
				if (key === 'setLokus') {
					setValue('setLokus', null, { shouldValidate: true });
				} else {
					setValue(key, 0, { shouldValidate: true });
				}
			});
		}
	};

	const jenisAkunBelanjaValues = watch(jenisAkunBelanjaKeys);

	const jenisAkunBelanja = useMemo(() => {
		const idx = jenisAkunBelanjaValues?.findIndex(Boolean);
		return idx !== -1 ? JENIS_AKUN_BELANJA?.[idx] : null;
	}, [jenisAkunBelanjaValues]);

	const filterParams = useMemo(() => {
		if (!jenisAkun) {
			return;
		}
		const base = {
			tahun: tahun?.at(0) || new Date().getFullYear(),
			maxLevel: 5,
			setKabKota,
			setPerjadin
		};
		if (jenisAkun.name !== 'isBl') {
			return { ...base, [jenisAkun.name]: 1 };
		}
		if (jenisAkunBelanja) {
			if (jenisAkunBelanja.name === 'setLokus') {
				return { ...base, setLokus: 'blud' };
			}
			return { ...base, [jenisAkunBelanja.name]: 1 };
		}
		return;
	}, [tahun, jenisAkun, jenisAkunBelanja, setKabKota, setPerjadin]);

	const handleJenisAkunBelanjaChange = (jenisAkunBelanja: JenisAkunOption | null) => {
		jenisAkunBelanjaKeys.forEach((key) => {
			const isJenis = key === jenisAkunBelanja?.name;
			const isLokus = key === 'setLokus';
			if (isLokus) {
				setValue('setLokus', isJenis ? 'blud' : null, { shouldValidate: true });
			} else {
				setValue(key, isJenis ? 1 : 0, { shouldValidate: true });
			}
		});
	};
	const errorJenisAkun = useMemo(() => {
		if (!errors) {
			return null;
		}
		const error = Object.entries(errors).map(([key, value]) => {
			const isJenisAkun = JENIS_AKUN.find((v) => v.name === key);
			const isJenisAkunBelanja = JENIS_AKUN_BELANJA.find((v) => v.name === key);

			if (isJenisAkun) {
				return { type: 'jenisAkun', message: value?.message, label: isJenisAkun?.label };
			}
			if (isJenisAkunBelanja) {
				return { type: 'jenisAkunBelanja', message: value?.message, label: isJenisAkunBelanja?.label };
			}
		});
		const jenisAkunError = error.filter((v) => v?.type === 'jenisAkun');
		const jenisAkunBelanjaError = error.filter((v) => v?.type === 'jenisAkunBelanja');
		if (jenisAkunError.length || jenisAkunBelanjaError.length) {
			return {
				jenisAkun: jenisAkunError?.length
					? jenisAkunError?.map((v) => `${v?.label} ${v?.message}.`)
					: undefined,
				jenisAkunBelanja: jenisAkunBelanjaError?.length
					? jenisAkunBelanjaError?.map((v) => `${v?.label} ${v?.message}`)
					: undefined
			};
		}
		return null;
	}, [errors]);

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<FormProvider {...methods}>
				<form className='form-content' id='formCreateAkun' onSubmit={handleSubmit(onSubmit)}>
					<BooleanField
						className='@lg:min-w-3xs'
						label='Akun Induk?'
						name='isParent'
						onChange={setIsParent}
						value={isParent}
					/>
					<FormTahunField
						className='@lg:min-w-3xs'
						control={control}
						fieldName='tahun'
						label='Tahun'
						multiple
						required
					/>
					<FormFlagAkun label='Flag & Atribut Akun' options={FLAG_FIELDS} />
					<FieldJenisAkun
						errorMessage={errorJenisAkun?.jenisAkun}
						label='Jenis Akun'
						onValueChange={handleJenisAkunChange}
						options={JENIS_AKUN}
						value={jenisAkun}
					/>
					<FieldJenisAkun
						disabled={!isBl}
						errorMessage={errorJenisAkun?.jenisAkunBelanja}
						label='Jenis Akun Belanja'
						onValueChange={handleJenisAkunBelanjaChange}
						options={JENIS_AKUN_BELANJA}
						required
						value={jenisAkunBelanja}
					/>
					<FormAkunField
						control={control}
						disabled={isParent || !filterParams}
						fieldName='parentId'
						label='Akun Induk'
						limit={50}
						onValueChange={handleParentChange}
						params={filterParams}
						required={!isParent}
					/>
					<FormTextField
						control={control}
						disabled={isKodeDisabled}
						fieldName='kodeAkun'
						label='Kode Akun'
						placeholder={isKodeDisabled ? 'Pilih parent terlebih dahulu' : 'Contoh: 5.1.01.01'}
						required
					/>
					<FormTextField
						control={control}
						disabled
						fieldName='level'
						label='Level (Otomatis)'
						required
						type='number'
					/>

					<FormTextField control={control} fieldName='namaAkun' label='Nama Akun' required />

					<FormTextareaField
						control={control}
						fieldName='deskripsi'
						label='Deskripsi'
						name='deskripsi_akun'
					/>
				</form>
			</FormProvider>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formCreateAkun' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
