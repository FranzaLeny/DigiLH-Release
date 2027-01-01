'use client';

import { id as localeId } from 'date-fns/locale';
import { CalendarIcon, XIcon } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import type { DateRange, PropsBase, PropsRange, PropsRangeRequired } from 'react-day-picker';

import { Calendar } from '@/shared/components/ui/shadcn/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/shadcn/popover';
import { formatDate } from '@/shared/utils/date';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '../ui/shadcn/input-group';
import { FieldWrapper } from './field-wrapper';

export type DateRangeSelectProps = Omit<
	PropsBase & (PropsRangeRequired | PropsRange),
	'disabled' | 'onSelect' | 'mode' | 'children' | 'id'
> & {
	disabledDate?: PropsBase & (PropsRangeRequired | PropsRange)['disabled'];
	disabled?: boolean;
	readOnly?: boolean;
	isClearable?: boolean;
	placeholder?: string;
	formatPattern?: string;
	name?: string;
	invalid?: boolean;
	errorMessage?: string;
	mode?: 'range';
	onInputChange?: (value: string | null) => void;
	onSelect?: (value?: DateRange | undefined) => void;
	onClear?: () => void;
	dateRangeSeparator?: string;
	defaultSelected?: DateRange;
	id?: string;
	className?: string;
};

export const DateRangeSelect = (props: DateRangeSelectProps) => {
	const {
		readOnly,
		disabled,
		isClearable = true,
		formatPattern = 'PPP',
		placeholder = 'Pilih range tanggal...',
		className,
		name,
		mode = 'range',
		onInputChange,
		onClear,
		dateRangeSeparator = 's/d',
		defaultSelected,
		id: propsId,
		invalid,
		errorMessage,
		...rest
	} = props;
	const reactId = useId();
	const id = propsId || reactId;
	const [selected, setSelected] = useState<DateRange | undefined>(rest.selected);

	const isInvalid = invalid || !!errorMessage;

	const stringValue = useMemo(() => {
		if (rest.selected || selected) {
			const { from, to } = selected || (rest.selected as DateRange);
			const isRange = from && to;
			if (isRange) {
				return `${formatDate(from, formatPattern)} ${dateRangeSeparator} ${formatDate(to, formatPattern)}`;
			} else if (from) {
				return formatDate(from, formatPattern);
			} else if (to) {
				return formatDate(to, formatPattern);
			} else {
				return '';
			}
		}
		return '';
	}, [rest.selected, formatPattern, selected, dateRangeSeparator]);

	const canClear = isClearable && !disabled && !readOnly && Boolean(stringValue);

	const handleInputChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			onInputChange?.(e.target.value || null);
		},
		[onInputChange]
	);

	useEffect(() => {
		setSelected(rest.selected);
	}, [rest.selected]);

	useEffect(() => {
		if (defaultSelected) {
			setSelected(defaultSelected);
		}
	}, [defaultSelected]);

	const handleSelect = useCallback(
		(value?: DateRange | undefined) => {
			setSelected(value);
			rest?.onSelect?.(value);
		},
		[rest.onSelect]
	);

	const handleClear = useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			e.preventDefault();
			e.stopPropagation();
			if (!canClear) return;
			setSelected(undefined);
			onClear?.();
			onInputChange?.(null);
			rest?.onSelect?.(undefined);
		},
		[canClear, onClear, onInputChange, rest.onSelect]
	);

	return (
		<Popover open={disabled || readOnly ? false : undefined}>
			<PopoverTrigger nativeButton={false} render={<InputGroup className={className} />}>
				<InputGroupInput
					aria-invalid={isInvalid}
					aria-label={name}
					disabled={disabled}
					id={id}
					name={name}
					onChange={handleInputChange}
					placeholder={placeholder}
					readOnly={readOnly}
					tabIndex={-1}
					value={stringValue}
				/>
				<InputGroupAddon align='inline-end' className='cursor-pointer'>
					{canClear && (
						<InputGroupButton
							aria-label='Hapus rentang tanggal'
							className='ml-auto size-5 rounded-full'
							onClick={handleClear}
							onPointerDown={(e) => e.stopPropagation()}
							size='icon-xs'
							tabIndex={-1}
							type='button'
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
					locale={localeId}
					showOutsideDays={false}
					{...rest}
					mode={mode}
					numberOfMonths={2}
					onSelect={handleSelect}
					selected={selected}
				/>
			</PopoverContent>
		</Popover>
	);
};

export type DateFieldProps = DateRangeSelectProps & {
	label?: string;
	description?: string;
	required?: boolean;
};

export const DateRangeField = (props: DateFieldProps) => {
	const {
		label = 'Tanggal',
		description,
		errorMessage,
		invalid,
		required,
		className,
		id: propsId,
		placeholder = `${label} ...`,
		...rest
	} = props;
	const reactId = useId();
	const id = propsId || reactId;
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
			<DateRangeSelect
				errorMessage={errorMessage}
				id={id}
				invalid={invalid}
				placeholder={placeholder}
				{...rest}
			/>
		</FieldWrapper>
	);
};
