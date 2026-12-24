'use client';

import type { Control, UseFormSetValue } from 'react-hook-form';

import { FormPangkatField } from '@/features/umum/pangkat-golongan/components/common/field-pangkat';
import { FormPegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { FormTextField } from '@/shared/components/field/text';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import type { InputNotaDinasSchema, OutputNotaDinasSchema } from '../../../schema';

type TabPenandatanganProps = {
	control: Control<InputNotaDinasSchema, unknown, OutputNotaDinasSchema>;
	setValue: UseFormSetValue<InputNotaDinasSchema>;
};

export const TabPenandatangan = ({ control, setValue }: TabPenandatanganProps) => {
	const handlePegawaiTtdChange = (pegawai?: PegawaiListItem | null) => {
		if (!pegawai?.id) {
			setValue('namaTtd', '', { shouldValidate: true, shouldDirty: true });
			setValue('nipTtd', null, { shouldValidate: true, shouldDirty: true });
			setValue('pangkatTtd', null, { shouldValidate: true, shouldDirty: true });
			setValue('jabatanTtd', '', { shouldValidate: true, shouldDirty: true });
			return;
		}
		setValue('namaTtd', pegawai.nama, { shouldValidate: true, shouldDirty: true });
		setValue('nipTtd', pegawai.nip || null, { shouldValidate: true, shouldDirty: true });
		setValue('pangkatTtd', pegawai.kodePangkatGolongan || null, {
			shouldValidate: true,
			shouldDirty: true
		});
		setValue('jabatanTtd', pegawai.jabatan || '', { shouldValidate: true, shouldDirty: true });
	};

	return (
		<TabsContent className='card @container m-0' value='penandatangan'>
			<div className='form-content'>
				<FormPegawaiField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='pegawaiTtdId'
					label='Pilih Penandatangan dari Master Pegawai'
					onValueChange={handlePegawaiTtdChange}
					params={{ isTtd: 1 }}
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='tempatTtd'
					label='Tempat Penandatangan'
					required
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					description='Snapshot dikirim dari FE dan tetap dapat diubah bila data master keliru'
					fieldName='namaTtd'
					label='Nama Penandatangan'
					required
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='nipTtd'
					label='NIP Penandatangan'
				/>
				<FormPangkatField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='pangkatTtd'
					label='Pangkat / Golongan Penandatangan'
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='jabatanTtd'
					label='Jabatan Penandatangan'
				/>
			</div>
		</TabsContent>
	);
};
