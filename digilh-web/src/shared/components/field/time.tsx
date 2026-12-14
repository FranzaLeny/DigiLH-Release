'use client';

import { useId } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { TimePicker, type TimePickerProps } from '@/shared/components/ui/time';
import { FieldWrapper } from './field-wrapper';

export type TimeFieldProps = TimePickerProps & {
	label: string;
	description?: string;
	errorMessage?: string;
	required?: boolean;
};

export const TimeField = (props: TimeFieldProps) => {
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
			<TimePicker
				id={id}
				invalid={isInvalid}
				placeholder={placeholder ?? `Pilih ${label} ...`}
				{...rest}
			/>
		</FieldWrapper>
	);
};

export type FormTimeFieldProps<U extends FieldValues, C, O = U> = Omit<
	TimeFieldProps,
	'value' | 'onChange'
> & { control: Control<U, C, O>; fieldName: Path<U>; onValueChange?: (value: string) => void };

export const FormTimeField = <U extends FieldValues, C = unknown, O = U>(
	props: FormTimeFieldProps<U, C, O>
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

	const handleChange = (value: string) => {
		onValueChange?.(value);
		const val = value || (props.required ? '' : null);
		onChange(val);
	};

	const handleClear = () => {
		onClear?.();
		onChange(props.required ? '' : null);
	};

	return (
		<TimeField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onBlur={onBlur}
			onChange={handleChange}
			onClear={handleClear}
			ref={ref}
			value={value}
		/>
	);
};
export type FormTimePickerProps<U extends FieldValues, C, O = U> = Omit<
	TimePickerProps,
	'value' | 'onChange'
> & { control: Control<U, C, O>; fieldName: Path<U>; onValueChange?: (value: string) => void };

export const FormTimePicker = <U extends FieldValues, C = unknown, O = U>(
	props: FormTimePickerProps<U, C, O>
) => {
	const { control, fieldName, onValueChange, onClear, ...rest } = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isLoading || disabled || props.disabled;

	const handleChange = (value: string) => {
		onValueChange?.(value);
		const val = value || (props.required ? '' : null);
		onChange(val);
	};

	const handleClear = () => {
		onClear?.();
		onChange(props.required ? '' : null);
	};

	return (
		<div className='flex min-w-10 flex-col gap-1'>
			<TimePicker
				name={fieldName}
				{...rest}
				disabled={isDisabled}
				invalid={invalid}
				onBlur={onBlur}
				onChange={handleChange}
				onClear={handleClear}
				ref={ref}
				value={value}
			/>
			{error?.message && (
				<span className='text-destructive text-[10px] leading-none'>{error.message}</span>
			)}
		</div>
	);
};
