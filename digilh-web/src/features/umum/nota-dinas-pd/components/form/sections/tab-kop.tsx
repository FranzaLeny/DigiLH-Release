'use client';

import type { Control } from 'react-hook-form';

import { FormKopSuratField } from '@/features/umum/kop-surat/components/common/field-kop-surat';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import type { InputNotaDinasSchema, OutputNotaDinasSchema } from '../../../schema';

type TabKopProps = { control: Control<InputNotaDinasSchema, unknown, OutputNotaDinasSchema> };

export const TabKop = ({ control }: TabKopProps) => {
	return (
		<TabsContent className='card @container m-0' value='kop'>
			<div className='form-content'>
				<FormKopSuratField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='kopSuratId'
					label='Kop Surat Nota Dinas'
					useDefault
				/>
			</div>
		</TabsContent>
	);
};
