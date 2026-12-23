'use client';

import { useEffect, useRef, useState } from 'react';
import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormAkunField } from '@/features/perencanaan/akun/components/common/field-akun';
import type { AkunPerencanaanListItem } from '@/features/perencanaan/akun/types';
import { FormRkaSubGiatField } from '@/features/perencanaan/rka-sub-kegiatan/components/common/field-rka-sub-giat';
import type { RkaSubGiatListItem } from '@/features/perencanaan/rka-sub-kegiatan/types';
import type {
	InputCreateSchema,
	OutputCreateSchema
} from '@/features/umum/perjalanan-dinas/schema';
import { FormAutocompleteField } from '@/shared/components/field/autocomplete';
import { FormTextField } from '@/shared/components/field/text';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { LIST_ALAT_ANGKUT, LIST_TINGKAT_PD } from '../../../constants';

type TabAnggaranProps = {
	control: Control<InputCreateSchema, unknown, OutputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
};

const kombinasi = <T,>(arr: T[], min = 1, max?: number) => {
	const hasil: T[][] = [];

	const helper = (start: number, combo: T[], targetLength: number) => {
		if (combo.length === targetLength) {
			hasil.push([...combo]);
			return;
		}

		for (let i = start; i < arr.length; i++) {
			combo.push(arr[i]);
			helper(i + 1, combo, targetLength);
			combo.pop();
		}
	};

	for (let len = min; len <= (max || arr.length); len++) {
		helper(0, [], len);
	}

	return hasil.map((item) => item.join('/'));
};

const LIST_KENDARAAN_KOMB = kombinasi([...LIST_ALAT_ANGKUT], 1, 3);

export const TabAnggaran = ({ control, setValue }: TabAnggaranProps) => {
	const [akun, setAkun] = useState<AkunPerencanaanListItem | null>(null);
	const [subKegiatan, setSubKegiatan] = useState<RkaSubGiatListItem | null>(null);
	const tahun = useWatch({ control, name: 'tahun' });
	const subGiatId = useWatch({ control, name: 'subBlId' });
	const akunId = useWatch({ control, name: 'akunId' });
	const skpdId = useWatch({ control, name: 'skpdId' });
	const kodeRekening = useWatch({ control, name: 'kodeRekening' });
	const initialKodeRef = useRef<{ kodeSubGiat?: string; kodeAkun?: string }>({});

	useEffect(() => {
		if (!subGiatId) {
			setSubKegiatan(null);
			initialKodeRef.current.kodeSubGiat = undefined;
		}
	}, [subGiatId]);

	useEffect(() => {
		if (!akunId) {
			setAkun(null);
			initialKodeRef.current.kodeAkun = undefined;
		}
	}, [akunId]);

	useEffect(() => {
		if (kodeRekening && !initialKodeRef.current.kodeSubGiat && !initialKodeRef.current.kodeAkun) {
			const parts = kodeRekening.split('.');
			if (parts.length >= 7) {
				const indexAkun = parts.findIndex((p, idx) => idx > 0 && p === '5');
				if (indexAkun !== -1) {
					initialKodeRef.current = {
						kodeSubGiat: parts.slice(0, indexAkun).join('.'),
						kodeAkun: parts.slice(indexAkun).join('.')
					};
				}
			}
		}
	}, [kodeRekening]);

	useEffect(() => {
		if (subKegiatan?.kodeSubGiat) {
			initialKodeRef.current.kodeSubGiat = subKegiatan.kodeSubGiat;
		}
		if (akun?.kodeAkun) {
			initialKodeRef.current.kodeAkun = akun.kodeAkun;
		}

		const effectiveSubGiat = subKegiatan?.kodeSubGiat || initialKodeRef.current.kodeSubGiat;
		const effectiveAkun = akun?.kodeAkun || initialKodeRef.current.kodeAkun;

		if (effectiveSubGiat && effectiveAkun && (akun || subKegiatan)) {
			setValue('kodeRekening', `${effectiveSubGiat}.${effectiveAkun}`, {
				shouldValidate: true,
				shouldDirty: true
			});
		}
	}, [akun, subKegiatan, setValue]);

	return (
		<TabsContent className='card @container m-0' value='anggaran'>
			<div className='form-content'>
				<FormRkaSubGiatField
					control={control}
					disabled={!tahun || !skpdId}
					fieldName='subBlId'
					keyValue='rkaSubGiatAktifId'
					label='Sub Kegiatan'
					onValueChange={setSubKegiatan}
					params={{ skpdId, tahun }}
				/>
				<FormAkunField
					control={control}
					disabled={!tahun || !subGiatId || !skpdId}
					fieldName='akunId'
					label='Akun Belanja'
					onValueChange={setAkun}
					params={{ tahun: tahun, setPerjadin: 1, setInput: 1, isBarjas: 1 }}
				/>
				<FormTextField
					className='@lg:min-w-[calc(1/3*100%-var(--spacing)*4)]'
					control={control}
					description='Akan terisi otomatis berdasarkan akun dan sub kegiatan yang dipilih'
					fieldName='kodeRekening'
					label='Kode Rekening'
					readOnly
				/>
				<FormAutocompleteField
					className='@lg:min-w-[calc(1/3*100%-var(--spacing)*4)]'
					control={control}
					fieldName='tingkatPd'
					items={LIST_TINGKAT_PD}
					label='Tingkat Perjalanan'
				/>
				<FormAutocompleteField
					className='min-w-[calc(1/3*100%-var(--spacing)*4)]'
					control={control}
					fieldName='alatAngkut'
					items={LIST_KENDARAAN_KOMB}
					label='Alat Angkut'
				/>
			</div>
		</TabsContent>
	);
};
