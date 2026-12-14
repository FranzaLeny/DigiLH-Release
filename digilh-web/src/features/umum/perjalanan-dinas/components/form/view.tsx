'use client';

import { BriefcaseIcon, MapPinIcon } from 'lucide-react';

import { ReadonlyField } from '@/shared/components/field/readonly';
import type { PerjalananDinas } from '../../types';

export const ViewForm = ({ data }: { data: PerjalananDinas }) => {
	return (
		<div className='form-content'>
			<ReadonlyField icon={BriefcaseIcon} label='Maksud Perjalanan' value={data?.maksudPd} />
			<ReadonlyField icon={MapPinIcon} label='Tingkat Perjalanan' value={data?.tingkatPd} />
		</div>
	);
};
