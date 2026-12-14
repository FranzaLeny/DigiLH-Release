'use client';

import { type Control, useWatch } from 'react-hook-form';

import { FormBooleanField } from '@/shared/components/field/boolean';
import { FormTextField } from '@/shared/components/field/text';
import type { InputCreateSchema } from '../../../schema';
import { TextStyleFields } from '../style-fields';

type StepBagianBawahProps = { control: Control<InputCreateSchema> };

export const StepBagianBawah = ({ control }: StepBagianBawahProps) => {
	const [bottomBaris1, bottomBaris2, bottomBaris3, bottomBaris4] = useWatch({
		control,
		name: ['bottomBaris1', 'bottomBaris2', 'bottomBaris3', 'bottomBaris4']
	});

	return (
		<>
			<h2 className='text-primary text-lg font-bold'>Bagian Bawah Kop (Footer)</h2>

			<div>
				<FormTextField control={control} fieldName='bottomBaris1' label='Teks Baris 1 Bawah (Utama)' />
				<TextStyleFields control={control} name='bottomBaris1Style' value={bottomBaris1} />
			</div>
			<div>
				<FormTextField control={control} fieldName='bottomBaris2' label='Teks Baris 2 Bawah' />
				<TextStyleFields control={control} name='bottomBaris2Style' value={bottomBaris2} />
			</div>
			<div>
				<FormTextField control={control} fieldName='bottomBaris3' label='Teks Baris 3 Bawah' />
				<TextStyleFields control={control} name='bottomBaris3Style' value={bottomBaris3} />
			</div>
			<div>
				<FormTextField control={control} fieldName='bottomBaris4' label='Teks Baris 4 Bawah' />
				<TextStyleFields control={control} name='bottomBaris4Style' value={bottomBaris4} />
			</div>

			<FormBooleanField
				control={control}
				fieldName='bottomPemisah'
				label='Tampilkan Garis Pemisah Bawah'
			/>
		</>
	);
};
