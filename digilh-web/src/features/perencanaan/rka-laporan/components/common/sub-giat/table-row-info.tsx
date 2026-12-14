import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/css';

type TableRowInfoProps = { label: ReactNode; value: ReactNode };

export const TableRowInfo = ({ label, value }: TableRowInfoProps) => {
	return (
		<tr className={cn('print:bg-transparent', !value && 'bg-destructive/50')}>
			<td className='border-r-0 align-top font-normal whitespace-nowrap'>{label}</td>
			<td className='w-fit border-x-0 px-1! text-center align-top font-normal'>:</td>
			<td className='w-full border-l-0 align-top font-normal'>{value || '-'}</td>
		</tr>
	);
};
