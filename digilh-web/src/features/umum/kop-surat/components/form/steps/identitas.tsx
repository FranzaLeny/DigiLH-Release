'use client';

import { RotateCcw } from 'lucide-react';
import type { Control } from 'react-hook-form';
import { useWatch } from 'react-hook-form';

import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { FormRadioGroupField } from '@/shared/components/field/radio-group';
import { FormTextField } from '@/shared/components/field/text';
import { Button } from '@/shared/components/ui/shadcn/button';
import { ITEMS_JENIS_KOP } from '../../../constants';
import type { InputCreateSchema } from '../../../schema';

type StepIdentitasProps = {
	control: Control<InputCreateSchema>;
	resetValues: (jenis?: number | undefined) => void;
};

export const StepIdentitas = ({ control, resetValues }: StepIdentitasProps) => {
	const jenis = useWatch({ control, name: 'jenis' });
	return (
		<>
			<h2 className='min-w-full text-lg font-bold'>Identitas Kop Surat</h2>
			<FormRadioGroupField
				className='min-w-xs'
				control={control}
				fieldName='jenis'
				items={ITEMS_JENIS_KOP}
				label='Jenis Kop'
				required
				type='number'
			/>
			<Button
				className='w-fit min-w-fit flex-none'
				onClick={() => resetValues(jenis)}
				type='button'
				variant='destructive'
			>
				<RotateCcw />
				Default
			</Button>
			<FormTextField
				control={control}
				fieldName='nama'
				label='Nama Kop Surat'
				name='nama_kop_surat'
				required
			/>

			<FormSkpdField control={control} fieldName='skpdId' label='SKPD Terkait' />
		</>
	);
};
