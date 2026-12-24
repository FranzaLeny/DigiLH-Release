'use client';

import { type Control, useWatch } from 'react-hook-form';

import { FormKopSuratField } from '@/features/umum/kop-surat/components/common/field-kop-surat';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { STATUS } from '@/shared/constants/status';
import type { InputCreateSchema, OutputCreateSchema } from '../../../schema';

type TabKopProps = { control: Control<InputCreateSchema, unknown, OutputCreateSchema> };

export const TabKop = ({ control }: TabKopProps) => {
	const withSpd = useWatch({ control, name: 'withSpd' });
	const skpdId = useWatch({ control, name: 'skpdId' });

	return (
		<TabsContent className='card @container m-0' value='kop'>
			<div className='form-content'>
				<FormKopSuratField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='kopSuratId'
					label='Kop Surat (ST)'
					params={{ skpdId: skpdId || undefined, status: STATUS.ACTIVE }}
					required
					useDefault
				/>

				{!!withSpd && (
					<FormKopSuratField
						className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
						control={control}
						fieldName='spdKopSuratId'
						label='Kop Surat (SPD)'
						params={{ skpdId: skpdId || undefined, status: STATUS.ACTIVE }}
						required
						useDefault
					/>
				)}
			</div>
		</TabsContent>
	);
};
