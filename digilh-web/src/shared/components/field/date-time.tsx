'use client';

import { setHours, setMinutes } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { CalendarIcon, XIcon } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { Button } from '@/shared/components/ui/shadcn/button';
import { Calendar } from '@/shared/components/ui/shadcn/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/shadcn/popover';
import { ScrollArea, ScrollBar } from '@/shared/components/ui/shadcn/scroll-area';
import { formatDate, formatLongDateTime, parseDate } from '@/shared/utils/date';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '../ui/shadcn/input-group';
import { FieldWrapper } from './field-wrapper';

export type DateTimeFieldProps = Omit<
	React.ComponentProps<'input'>,
	'type' | 'value' | 'onChange' | 'children' | 'id'
> & {
	label: string;
	value?: Date | string | undefined | null;
	onChange?: (value: Date | string | undefined | null) => void;
	onClear?: () => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	isClearable?: boolean;
	displayPattern?: string;
	placeholder?: string;
	emptyValue?: Date | string | null;
	calendarProps?: Omit<
		React.ComponentProps<typeof Calendar>,
		'onSelect' | 'selected' | 'mode' | 'locale'
	>;
	type?: 'date' | 'string';
	closeOnSelect?: boolean;
};

export const DateTimeField = (props: DateTimeFieldProps) => {
	const {
		value,
		onChange,
		onClear,
		label,
		description,
		errorMessage,
		invalid,
		isClearable = true,
		readOnly,
		disabled,
		required,
		displayPattern = 'PPPppp',
		placeholder = `Pilih ${props.label} ...`,
		emptyValue = null,
		calendarProps,
		className,
		name,
		type = 'string',
		closeOnSelect = false,
		ref,
		...rest
	} = props;
	const id = useId();

	const canClear = isClearable && !disabled && !readOnly && !!value;

	const selectedValue = useMemo(() => {
		return parseDate(value);
	}, [value]);

	const isInvalid = invalid || !!errorMessage;
	const [open, setOpen] = useState(false);

	const handleSelect = (selectedDate: Date | undefined) => {
		if (readOnly || disabled) return;

		let newDate = selectedDate ? new Date(selectedDate) : new Date();
		if (selectedValue && newDate) {
			newDate = setHours(newDate, selectedValue.getHours());
			newDate = setMinutes(newDate, selectedValue.getMinutes());
		}
		const value = type === 'string' ? formatDate(newDate) : newDate;
		if (!value) {
			onChange?.(emptyValue);
			return;
		}
		onChange?.(value);

		if (closeOnSelect) {
			setOpen(false);
		}
	};

	const handleTimeChange = (typeTime: 'hour' | 'minute', timeValue: number) => {
		if (readOnly || disabled) return;
		const baseDate = selectedValue ? new Date(selectedValue) : new Date();

		let newDate = baseDate;

		if (typeTime === 'hour') {
			newDate = setHours(baseDate, timeValue);
		} else {
			newDate = setMinutes(baseDate, timeValue);
		}
		const value = type === 'string' ? formatDate(newDate) : newDate;
		onChange?.(value);
	};

	const handleClear = (e?: React.MouseEvent) => {
		e?.stopPropagation();
		if (readOnly || disabled) return;
		onClear?.();
		onChange?.(emptyValue);
	};

	const hours = Array.from({ length: 24 }, (_, i) => i);
	const minutes = Array.from({ length: 60 }, (_, i) => i);

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={required}
		>
			<Popover
				onOpenChange={disabled || readOnly ? undefined : setOpen}
				open={disabled || readOnly ? false : open}
			>
				<PopoverTrigger nativeButton={false} render={<InputGroup />}>
					<InputGroupInput
						disabled={disabled}
						placeholder={placeholder}
						{...rest}
						aria-invalid={isInvalid}
						aria-label={name}
						id={id}
						readOnly
						ref={ref}
						value={formatLongDateTime(selectedValue, displayPattern) || ''}
					/>
					<InputGroupAddon align='inline-end' className='cursor-pointer'>
						{canClear && (
							<InputGroupButton
								aria-label='clear'
								className='ml-auto size-5 rounded-full'
								onClick={handleClear}
								size='icon-xs'
								tabIndex={-1}
								variant='ghost'
							>
								<XIcon />
							</InputGroupButton>
						)}
						<CalendarIcon className='text-muted-foreground mr-2 size-4' />
					</InputGroupAddon>
				</PopoverTrigger>
				<PopoverContent align='start' className='w-auto p-0'>
					<div className='flex flex-col sm:flex-row'>
						<Calendar
							captionLayout='dropdown'
							fixedWeeks
							hideNavigation
							locale={localeId}
							showOutsideDays
							{...calendarProps}
							mode='single'
							onSelect={handleSelect}
							selected={selectedValue}
						/>
						<div className='flex flex-col divide-y border-t sm:h-75 sm:flex-row sm:divide-x sm:divide-y-0 sm:border-t-0 sm:border-l'>
							<ScrollArea className='w-full sm:w-auto'>
								<div className='flex p-2 sm:flex-col'>
									{hours.map((hour) => (
										<Button
											className='aspect-square shrink-0 sm:w-full'
											key={hour}
											onClick={() => handleTimeChange('hour', hour)}
											size='icon'
											variant={
												selectedValue && new Date(selectedValue).getHours() === hour ? 'default' : 'ghost'
											}
										>
											{hour.toString().padStart(2, '0')}
										</Button>
									))}
								</div>
								<ScrollBar className='sm:hidden' orientation='horizontal' />
							</ScrollArea>
							<ScrollArea className='w-full sm:w-auto'>
								<div className='flex p-2 sm:flex-col'>
									{minutes.map((minute) => (
										<Button
											className='aspect-square shrink-0 sm:w-full'
											key={minute}
											onClick={() => handleTimeChange('minute', minute)}
											size='icon'
											variant={selectedValue && selectedValue.getMinutes() === minute ? 'default' : 'ghost'}
										>
											{minute.toString().padStart(2, '0')}
										</Button>
									))}
								</div>
								<ScrollBar className='sm:hidden' orientation='horizontal' />
							</ScrollArea>
						</div>
					</div>
				</PopoverContent>
			</Popover>
		</FieldWrapper>
	);
};

export type FormDateTimeFieldProps<U extends FieldValues, C, O = U> = Omit<
	DateTimeFieldProps,
	'value' | 'onChange'
> & { control: Control<U, C, O>; fieldName: Path<U> };

export const FormDateTimeField = <U extends FieldValues, C = unknown, O = U>(
	props: FormDateTimeFieldProps<U, C, O>
) => {
	const { control, fieldName, ...rest } = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isLoading || disabled || props.disabled;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;

	const handleChange = (v: unknown) => {
		onChange(v);
	};

	return (
		<DateTimeField
			emptyValue={rest?.required ? '' : undefined}
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onBlur={onBlur}
			onChange={handleChange}
			ref={ref}
			value={value}
		/>
	);
};
