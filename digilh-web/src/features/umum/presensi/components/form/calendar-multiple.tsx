'use client';

import type { OnSelectHandler } from '@daypicker/react';
import { id as localeId } from 'date-fns/locale';

import { Button } from '@/shared/components/ui/shadcn/button';
import { Calendar } from '@/shared/components/ui/shadcn/calendar';
import { formatDate, parseDate } from '@/shared/utils/date';

type CalendarMultipleProps = { value: string[]; onChange: (value: string[]) => void };

export const CalendarMultiple = ({ value, onChange }: CalendarMultipleProps) => {
	const dateValues = value.map((dateStr) => parseDate(dateStr)).filter((d): d is Date => d !== null);

	const handleDaysSelect: OnSelectHandler<Date[] | undefined> = (dateValues) => {
		const daysStr = dateValues?.map((d) => formatDate(d, 'yyyy-MM-dd')) || [];

		onChange(daysStr);
	};

	const handleResetClick = () => onChange([]);

	return (
		<div>
			<Calendar
				captionLayout='dropdown'
				className='mx-auto'
				fixedWeeks
				footer={
					value.length > 0 && (
						<div className='space-y-2.5'>
							<div className='flex items-center justify-between text-xs'>
								<span className='text-muted-foreground font-semibold'>Terpilih {value.length} hari:</span>
								<Button
									className='h-6 p-1 text-red-600 hover:bg-red-50 hover:text-red-700'
									onClick={handleResetClick}
									size='sm'
									type='button'
									variant='ghost'
								>
									Hapus Semua
								</Button>
							</div>
						</div>
					)
				}
				locale={localeId}
				mode='multiple'
				onSelect={handleDaysSelect}
				selected={dateValues}
				showOutsideDays
				title='coba'
			/>
		</div>
	);
};
