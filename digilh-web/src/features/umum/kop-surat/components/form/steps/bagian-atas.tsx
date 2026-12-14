'use client';

import { type Control, useWatch } from 'react-hook-form';

import { FormBooleanField } from '@/shared/components/field/boolean';
import { FormTextField } from '@/shared/components/field/text';
import type { InputCreateSchema } from '../../../schema';
import { TextStyleFields } from '../style-fields';

type StepBagianAtasProps = { control: Control<InputCreateSchema> };

export const StepBagianAtas = ({ control }: StepBagianAtasProps) => {
	const [topBaris1, topBaris2, topBaris3, topBaris4, topBaris5] = useWatch({
		control,
		name: ['topBaris1', 'topBaris2', 'topBaris3', 'topBaris4', 'topBaris5']
	});

	return (
		<>
			<h2 className='text-primary text-lg font-bold'>Bagian Atas Kop (Header)</h2>

			<div>
				<FormTextField
					control={control}
					fieldName='topBaris1'
					label='Teks Baris 1 Atas (Utama)'
					required
				/>
				<TextStyleFields control={control} name='topBaris1Style' value={topBaris1} />
			</div>

			<div>
				<FormTextField control={control} fieldName='topBaris2' label='Teks Baris 2 Atas' />
				<TextStyleFields control={control} name='topBaris2Style' value={topBaris2} />
			</div>
			<div>
				<FormTextField control={control} fieldName='topBaris3' label='Teks Baris 3 Atas' />
				<TextStyleFields control={control} name='topBaris3Style' value={topBaris3} />
			</div>
			<div>
				<FormTextField control={control} fieldName='topBaris4' label='Teks Baris 4 Atas' />
				<TextStyleFields control={control} name='topBaris4Style' value={topBaris4} />
			</div>
			<div>
				<FormTextField control={control} fieldName='topBaris5' label='Teks Baris 5 Atas' />
				<TextStyleFields control={control} name='topBaris5Style' value={topBaris5} />
			</div>

			<FormBooleanField
				control={control}
				fieldName='topPemisah'
				label='Tampilkan Garis Pemisah Atas'
			/>
		</>
	);
};
