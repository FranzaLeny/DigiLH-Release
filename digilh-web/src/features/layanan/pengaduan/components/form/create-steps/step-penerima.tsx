'use client';

import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

import type { PengaduanCreateInput } from '@/features/layanan/pengaduan/types';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { FormTextField } from '@/shared/components/field/text';

export const StepPenerima = () => {
	const { pegawai } = useSessionContext();
	const { control, setValue } = useFormContext<PengaduanCreateInput>();

	// biome-ignore lint/correctness/useExhaustiveDependencies: <setValue>
	useEffect(() => {
		if (pegawai) {
			setValue('namaPenerima', pegawai.nama);
			setValue('jabatanPenerima', pegawai.jabatan);
			setValue('nipPenerima', pegawai.nip);
		}
	}, [pegawai]);

	return (
		<div className='fade-in slide-in-from-right-4 animate-in space-y-4 duration-300'>
			<h3 className='text-muted-foreground mb-4 font-bold'>Privasi Identitas</h3>
			<div className='flex flex-wrap gap-4 *:min-w-full *:flex-1 *:md:min-w-sm'>
				<FormTextField
					control={control}
					fieldName='namaPenerima'
					label='Nama Penerima'
					placeholder='Nama Penerima'
				/>
				<FormTextField
					control={control}
					fieldName='jabatanPenerima'
					label='Jabatan'
					placeholder='Jabatan Penerima'
				/>
				<FormTextField
					control={control}
					fieldName='nipPenerima'
					label='NIP'
					placeholder='NIP Penerima'
				/>
			</div>
		</div>
	);
};
