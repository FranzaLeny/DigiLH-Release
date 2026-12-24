'use client';

import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormPangkatField } from '@/features/umum/pangkat-golongan/components/common/field-pangkat';
import { FormPegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import type {
	InputCreateSchema,
	OutputCreateSchema
} from '@/features/umum/perjalanan-dinas/schema';
import { FormTextField } from '@/shared/components/field/text';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';

type TabPenandatanganProps = {
	control: Control<InputCreateSchema, unknown, OutputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
};

export const TabPenandatangan = ({ control, setValue }: TabPenandatanganProps) => {
	const tempatTtdSpd = useWatch({ control, name: 'spdTempatTtd' });
	const skpdId = useWatch({ control, name: 'skpdId' });
	const namaTtdSpd = useWatch({ control, name: 'spdNamaTtd' });
	const withSpd = useWatch({ control, name: 'withSpd' });
	const nipTtdSpd = useWatch({ control, name: 'spdNipTtd' });
	const pangkatTtdSpd = useWatch({ control, name: 'spdPangkatTtd' });
	const pegawaiTtdId = useWatch({ control, name: 'spdPegawaiTtdId' });
	const spdJabatanTtd = useWatch({ control, name: 'spdJabatanTtd' });

	const handlePegawaiTtdChange = (pegawai?: PegawaiListItem | null) => {
		if (pegawai?.id) {
			setValue('namaTtd', pegawai.nama, { shouldValidate: true, shouldDirty: true });
			setValue('nipTtd', pegawai.nip || null, { shouldValidate: true, shouldDirty: true });
			setValue('pangkatTtd', pegawai.kodePangkatGolongan || null, {
				shouldValidate: true,
				shouldDirty: true
			});
			setValue('jabatanTtd', pegawai.jabatan || '', { shouldValidate: true, shouldDirty: true });
			if (!namaTtdSpd && withSpd)
				setValue('spdNamaTtd', pegawai.nama || '', { shouldValidate: true, shouldDirty: true });
			if (!pegawaiTtdId && withSpd)
				setValue('spdPegawaiTtdId', pegawai.id, { shouldValidate: true, shouldDirty: true });
			if (!nipTtdSpd && withSpd)
				setValue('spdNipTtd', pegawai.nip || null, { shouldValidate: true, shouldDirty: true });
			if (!spdJabatanTtd && withSpd)
				setValue('spdJabatanTtd', pegawai.jabatan || '', { shouldValidate: true, shouldDirty: true });
			if (!pangkatTtdSpd && withSpd)
				setValue('spdPangkatTtd', pegawai.kodePangkatGolongan || null, {
					shouldValidate: true,
					shouldDirty: true
				});
		} else {
			setValue('namaTtd', '', { shouldValidate: true, shouldDirty: true });
			setValue('nipTtd', null, { shouldValidate: true, shouldDirty: true });
			setValue('pangkatTtd', null, { shouldValidate: true, shouldDirty: true });
			setValue('jabatanTtd', '', { shouldValidate: true, shouldDirty: true });
		}
	};
	const handlePegawaiTtdSpdChange = (pegawai?: PegawaiListItem | null) => {
		if (pegawai?.id) {
			setValue('spdNamaTtd', pegawai.nama, { shouldValidate: true, shouldDirty: true });
			setValue('spdNipTtd', pegawai.nip || null, { shouldValidate: true, shouldDirty: true });
			setValue('spdJabatanTtd', pegawai.jabatan || '', { shouldValidate: true, shouldDirty: true });
			setValue('spdPangkatTtd', pegawai.kodePangkatGolongan || null, {
				shouldValidate: true,
				shouldDirty: true
			});
		} else {
			setValue('spdNamaTtd', '', { shouldValidate: true, shouldDirty: true });
			setValue('spdNipTtd', null, { shouldValidate: true, shouldDirty: true });
			setValue('spdJabatanTtd', '', { shouldValidate: true, shouldDirty: true });
			setValue('spdPangkatTtd', null, { shouldValidate: true, shouldDirty: true });
		}
	};

	const handleTempatTtdSpdChange = (value: string) => {
		if (!tempatTtdSpd && withSpd)
			setValue('spdTempatTtd', value || '', { shouldValidate: true, shouldDirty: true });
	};
	return (
		<TabsContent className='@container m-0 p-0' value='penandatangan'>
			<div className='gap-1 @lg:flex'>
				<div className='form-content card @lg:max-w-[calc(50%-var(--spacing)*1)]'>
					<h5 className='font-bold'>Data Penandatangan Surat Perintah Tugas</h5>
					<FormPegawaiField
						control={control}
						fieldName='pegawaiTtdId'
						label='Pilih Penandatangan ST'
						onValueChange={handlePegawaiTtdChange}
						params={{ isTtd: 1 }}
					/>
					<FormTextField control={control} fieldName='namaTtd' label='Nama Penandatangan ST' required />

					<FormTextField control={control} fieldName='nipTtd' label='NIP Penandatangan ST' />
					<FormPangkatField control={control} fieldName='pangkatTtd' label='Pangkat Penandatangan ST' />
					<FormTextField control={control} fieldName='jabatanTtd' label='Jabatan Penandatangan ST' />
					<FormTextField
						control={control}
						fieldName='tempatTtd'
						label='Tempat Penandatangan ST'
						onValueChange={handleTempatTtdSpdChange}
						required
					/>
				</div>
				<div className='form-content card bg-card/90 @lg:max-w-[calc(50%-var(--spacing)*1)]'>
					<h5 className='font-bold'>Data Penandatangan SPD</h5>
					<FormPegawaiField
						control={control}
						disabled={!withSpd}
						fieldName='spdPegawaiTtdId'
						label='Pilih Penandatangan SPD'
						onValueChange={handlePegawaiTtdSpdChange}
						params={{ isTtd: 1, skpdId }}
					/>

					<FormTextField
						control={control}
						disabled={!withSpd}
						fieldName='spdNamaTtd'
						label='Nama Penandatangan SPD'
						required={!!withSpd}
					/>

					<FormTextField
						control={control}
						disabled={!withSpd}
						fieldName='spdNipTtd'
						label='NIP Penandatangan SPD'
					/>
					<FormPangkatField
						control={control}
						disabled={!withSpd}
						fieldName='spdPangkatTtd'
						label='Pangkat Penandatangan SPD'
					/>
					<FormTextField
						control={control}
						disabled={!withSpd}
						fieldName='spdJabatanTtd'
						label='Jabatan Penandatangan SPD'
						required={!!withSpd}
					/>
					<FormTextField
						control={control}
						disabled={!withSpd}
						fieldName='spdTempatTtd'
						label='Tempat Penandatangan SPD'
						required={!!withSpd}
					/>
				</div>
			</div>
		</TabsContent>
	);
};
