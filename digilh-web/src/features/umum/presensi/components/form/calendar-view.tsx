'use client';

import type { DayPickerProps } from '@daypicker/react';
import { id as localeId } from 'date-fns/locale';

import { Calendar } from '@/shared/components/ui/shadcn/calendar';
import { cn } from '@/shared/utils/css';
import { parseDate } from '@/shared/utils/date';

type CalendarViewProps = { value: (string | Date)[]; className?: string } & Omit<
	DayPickerProps,
	'value' | 'selected' | 'onSelect' | 'mode' | 'locale'
>;

export const CalendarView = ({ value, className, ...props }: CalendarViewProps) => {
	const dateValues = value
		.map((v) => (v instanceof Date ? v : parseDate(v)))
		.filter((d): d is Date => d !== undefined && d !== null)
		.sort((a, b) => a.getTime() - b.getTime());

	return (
		<Calendar
			captionLayout='label'
			className={cn('mx-auto', className)}
			classNames={{ today: '', day_button: 'pointer-events-none select-none' }}
			endMonth={dateValues[dateValues?.length - 1]}
			modifiers={{ booked: dateValues }}
			modifiersClassNames={{
				booked: 'bg-primary text-primary-foreground font-semibold rounded-(--cell-radius) opacity-100!'
			}}
			startMonth={dateValues[0]}
			{...props}
			locale={localeId}
			mode='multiple'
			selected={[]}
		/>
	);
};
