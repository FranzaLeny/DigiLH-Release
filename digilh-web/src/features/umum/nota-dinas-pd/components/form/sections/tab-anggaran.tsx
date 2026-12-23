'use client';

import { useEffect, useState } from 'react';
import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormAkunField } from '@/features/perencanaan/akun/components/common/field-akun';
import type { AkunPerencanaanListItem } from '@/features/perencanaan/akun/types';
import { FormRkaSubGiatField } from '@/features/perencanaan/rka-sub-kegiatan/components/common/field-rka-sub-giat';
import { useGetRkaSubGiatDetail } from '@/features/perencanaan/rka-sub-kegiatan/hooks';
import type { RkaSubGiatListItem } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { useGetSkpdDetail } from '@/features/umum/skpd/hooks';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import type { InputNotaDinasSchema, OutputNotaDinasSchema } from '../../../schema';

type TabAnggaranProps = {
	control: Control<InputNotaDinasSchema, unknown, OutputNotaDinasSchema>;
	setValue: UseFormSetValue<InputNotaDinasSchema>;
};

export const TabAnggaran = ({ control, setValue }: TabAnggaranProps) => {
	const [subKegiatan, setSubKegiatan] = useState<RkaSubGiatListItem | null>(null);
	const [akun, setAkun] = useState<AkunPerencanaanListItem | null>(null);

	const skpdId = useWatch({ control, name: 'skpdId' });
	const tahun = useWatch({ control, name: 'tahun' });
	const subBlId = useWatch({ control, name: 'subBlId' });
	const kodeSubGiat = useWatch({ control, name: 'kodeSubGiat' });

	const { data: skpdDetail, isFetching: isFetchingSkpd } = useGetSkpdDetail(skpdId, {
		enabled: Boolean(skpdId)
	});
	const rkaSkpdId = skpdDetail?.skpdId || skpdId;

	const { data: subGiatDetail } = useGetRkaSubGiatDetail(
		subKegiatan?.id ?? '',
		Boolean(subKegiatan?.id)
	);

	const handleSubGiatChange = (item?: RkaSubGiatListItem | null) => {
		setSubKegiatan(item ?? null);
		if (!item) return;

		setValue('kodeKegiatan', item.kodeGiat || null, { shouldValidate: true, shouldDirty: true });
		setValue('namaKegiatan', item.namaGiat || null, { shouldValidate: true, shouldDirty: true });
		setValue('kodeSubGiat', item.kodeSubGiat || null, { shouldValidate: true, shouldDirty: true });
		setValue('namaSubGiat', item.namaSubGiat || null, { shouldValidate: true, shouldDirty: true });
		setValue(
			'pembebananKegiatan',
			`kegiatan ${item.kodeGiat} ${item.namaGiat} sub kegiatan ${item.kodeSubGiat} ${item.namaSubGiat}`.slice(
				0,
				511
			),
			{ shouldValidate: true, shouldDirty: true }
		);
		const nextKodeRekening = akun ? `${item.kodeSubGiat}.${akun.kodeAkun}` : item.kodeSubGiat;
		setValue('kodeRekening', nextKodeRekening, { shouldValidate: true, shouldDirty: true });
	};

	const handleAkunChange = (item?: AkunPerencanaanListItem | null) => {
		setAkun(item ?? null);
		const activeKodeSubGiat = subKegiatan?.kodeSubGiat || kodeSubGiat;
		if (item?.kodeAkun) {
			setValue(
				'kodeRekening',
				activeKodeSubGiat ? `${activeKodeSubGiat}.${item.kodeAkun}` : item.kodeAkun,
				{ shouldValidate: true, shouldDirty: true }
			);
		}
	};

	useEffect(() => {
		const danaList = subGiatDetail?.rkaSubGiatDana;
		if (!danaList || danaList.length === 0) return;
		const names = [...new Set(danaList.map((d) => d.nama.trim()).filter(Boolean))];
		if (names.length > 0) {
			setValue('sumberDana', names.join(', '), { shouldValidate: true, shouldDirty: true });
		}
	}, [subGiatDetail?.rkaSubGiatDana, setValue]);

	return (
		<TabsContent className='card @container m-0' value='anggaran'>
			<div className='form-content'>
				<FormRkaSubGiatField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					disabled={!tahun || !rkaSkpdId || isFetchingSkpd}
					fieldName='subBlId'
					keyValue='rkaSubGiatAktifId'
					label='Sub Kegiatan (RKA)'
					onValueChange={handleSubGiatChange}
					params={{ skpdId: rkaSkpdId, tahun }}
				/>
				<FormAkunField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					disabled={!tahun || !subBlId || !skpdId}
					fieldName='akunId'
					label='Akun Belanja'
					onValueChange={handleAkunChange}
					params={{ tahun, setPerjadin: 1, setInput: 1, isBarjas: 1 }}
				/>
				<FormTextField
					className='@lg:min-w-[calc(35%-var(--spacing)*4)]'
					control={control}
					fieldName='kodeKegiatan'
					label='Kode Kegiatan (Snapshot)'
				/>
				<FormTextField
					className='@lg:min-w-[calc(65%-var(--spacing)*4)]'
					control={control}
					fieldName='namaKegiatan'
					label='Nama Kegiatan (Snapshot)'
				/>
				<FormTextField
					className='@lg:min-w-[calc(35%-var(--spacing)*4)]'
					control={control}
					fieldName='kodeSubGiat'
					label='Kode Sub Kegiatan (Snapshot)'
				/>
				<FormTextField
					className='@lg:min-w-[calc(65%-var(--spacing)*4)]'
					control={control}
					fieldName='namaSubGiat'
					label='Nama Sub Kegiatan (Snapshot)'
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='pembebananKegiatan'
					label='Pembebanan Kegiatan'
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='sumberDana'
					label='Sumber Dana'
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='kodeRekening'
					label='Kode Rekening'
				/>
				<FormTextareaField
					className='w-full'
					control={control}
					fieldName='pernyataanDana'
					label='Pernyataan Ketersediaan Dana'
					required
				/>
			</div>
		</TabsContent>
	);
};
