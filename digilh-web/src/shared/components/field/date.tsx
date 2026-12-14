'use client';

import { isValid } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { CalendarIcon, XIcon } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { Calendar } from '@/shared/components/ui/shadcn/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/shadcn/popover';
import { formatDate, formatPlainDate, parseDate } from '@/shared/utils/date';
import { Button } from '../ui/shadcn/button';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '../ui/shadcn/input-group';
import { FieldWrapper } from './field-wrapper';

export type DateButtonSelectProps = Omit<
	React.ComponentProps<typeof Button>,
	'children' | 'onClick' | 'value' | 'onSelect'
> & {
	onSelect?: (selectedDate: Date | undefined) => void;
	value?: Date | string | undefined | null;

	calendarProps?: Omit<
		React.ComponentProps<typeof Calendar>,
		'onSelect' | 'selected' | 'mode' | 'locale'
	>;
	type?: 'date' | 'string';
	closeOnSelect?: boolean;
	label: string;
};
export const DateButtonSelect = (props: DateButtonSelectProps) => {
	const {
		value,
		disabled,
		calendarProps,
		name,
		type = 'string',
		closeOnSelect = true,
		ref,
		onSelect,
		id: providedId,
		label,
		...rest
	} = props;

	const selectedValue = useMemo(() => {
		return parseDate(value);
	}, [value]);

	const [open, setOpen] = useState(false);

	const handleSelect = (selectedDate: Date | undefined) => {
		if (closeOnSelect) {
			setOpen(false);
		}
		if (disabled) return;
		onSelect?.(selectedDate);
	};

	return (
		<Popover onOpenChange={disabled ? undefined : setOpen} open={disabled ? false : open}>
			<PopoverTrigger render={<Button aria-label={label} {...rest} />}>
				<CalendarIcon className='text-muted-foreground size-4' />
				{label}
			</PopoverTrigger>
			<PopoverContent align='start' className='w-auto p-0'>
				<Calendar
					captionLayout='dropdown'
					defaultMonth={selectedValue}
					hideNavigation
					locale={localeId}
					showOutsideDays
					{...calendarProps}
					mode='single'
					onSelect={handleSelect}
					selected={selectedValue}
				/>
			</PopoverContent>
		</Popover>
	);
};

export type DateSelectProps = Omit<
	React.ComponentProps<'input'>,
	'type' | 'value' | 'onChange' | 'children' | 'id' | 'onSelect'
> & {
	onSelect?: (selectedDate: Date | undefined) => void;
	value?: Date | string | undefined | null;
	onValueChange?: (value: Date | string | null) => void;
	onClear?: () => void;
	invalid?: boolean;
	isClearable?: boolean;
	displayPattern?: string;
	valuePattern?: string;
	placeholder?: string;
	calendarProps?: Omit<
		React.ComponentProps<typeof Calendar>,
		'onSelect' | 'selected' | 'mode' | 'locale'
	>;
	type?: 'date' | 'string';
	closeOnSelect?: boolean;
	mode?: 'single' | 'multiple' | 'range';
	id?: string;
};

export const DateSelect = (props: DateSelectProps) => {
	const {
		value,
		onValueChange,
		onClear,
		invalid,
		isClearable = true,
		readOnly,
		disabled,
		displayPattern = 'PPPP',
		placeholder = 'Pilih tanggal ...',
		calendarProps,
		className,
		name,
		type = 'string',
		closeOnSelect = true,
		ref,
		onSelect,
		id: providedId,
		...rest
	} = props;

	const canClear = isClearable && !disabled && !readOnly && !!value;

	const selectedValue = useMemo(() => {
		return parseDate(value);
	}, [value]);

	const [open, setOpen] = useState(false);

	const placeholderText = selectedValue ? formatDate(selectedValue, displayPattern) : placeholder;

	const handleSelect = (selectedDate: Date | undefined) => {
		if (closeOnSelect) {
			setOpen(false);
		}
		if (readOnly || disabled) return;
		onSelect?.(selectedDate);
		if (!selectedDate) {
			onValueChange?.(type === 'string' ? '' : null);
			return;
		}
		const newValue = new Date(selectedDate);
		if (typeof value === 'string' || type === 'string') {
			onValueChange?.(formatPlainDate(newValue));
		} else {
			onValueChange?.(newValue);
		}
	};

	const handleClear = (e?: React.MouseEvent) => {
		e?.stopPropagation();
		if (!canClear) return;
		onClear?.();
		onSelect?.(undefined);
		onValueChange?.(type === 'string' ? '' : null);
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (disabled || readOnly) return;
		const date = new Date(e.target.value);
		if (isValid(date)) {
			if (type === 'string') {
				onValueChange?.(formatDate(date, displayPattern));
			} else {
				onValueChange?.(date);
			}
		}
	};

	return (
		<Popover
			onOpenChange={disabled || readOnly ? undefined : setOpen}
			open={disabled || readOnly ? false : open}
		>
			<PopoverTrigger nativeButton={false} render={<InputGroup className={className} />}>
				<InputGroupInput
					disabled={disabled}
					placeholder={placeholderText}
					readOnly
					{...rest}
					aria-invalid={invalid}
					aria-label={name}
					onChange={handleInputChange}
					ref={ref}
					value={formatDate(selectedValue, displayPattern)}
				/>
				<InputGroupAddon align='inline-end'>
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
			</PopoverContent>
		</Popover>
	);
};

export type DateFieldProps = DateSelectProps & {
	label: string;
	description?: string;
	errorMessage?: string;
	required?: boolean;
};

export const DateField = (props: DateFieldProps) => {
	const {
		label,
		description,
		errorMessage,
		invalid,
		required,
		className,
		id: providedId,
		placeholder,
		...rest
	} = props;
	const generatedId = useId();
	const id = providedId || generatedId;

	const isInvalid = invalid || !!errorMessage;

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
			<DateSelect
				id={id}
				invalid={isInvalid}
				placeholder={placeholder ?? `Pilih ${label} ...`}
				{...rest}
			/>
		</FieldWrapper>
	);
};

export type FormDateFieldProps<U extends FieldValues, C, O = U> = Omit<DateFieldProps, 'value'> & {
	control: Control<U, C, O>;
	fieldName: Path<U>;
};

export const FormDateField = <U extends FieldValues, C = unknown, O = U>(
	props: FormDateFieldProps<U, C, O>
) => {
	const { control, fieldName, onValueChange, onClear, ...rest } = props;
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
	const handleChange = (value: Date | string | null) => {
		onValueChange?.(value);
		const val = value || (props.required ? '' : null);
		onChange(val);
	};
	const handleClear = () => {
		onClear?.();
		onChange(props.required ? '' : null);
	};
	return (
		<DateField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onBlur={onBlur}
			onClear={handleClear}
			onValueChange={handleChange}
			ref={ref}
			value={value}
		/>
	);
};
