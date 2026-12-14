'use client';

import { useId } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';
import type { Value } from 'react-phone-number-input';

import { PhoneInput } from '@/shared/components/ui/phone-input';
import { FieldWrapper } from './field-wrapper';

export type PhoneFieldProps = Omit<
	React.ComponentProps<typeof PhoneInput>,
	'onChange' | 'value' | 'children' | 'id'
> & {
	label: string;
	value?: Value;
	onChange?: (value: Value) => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	readOnly?: boolean;
	required?: boolean;
};

export const PhoneField = (props: PhoneFieldProps) => {
	const {
		label,
		value,
		onChange,
		description,
		errorMessage,
		invalid,
		required,
		disabled,
		readOnly,
		name,
		className,
		...rest
	} = props;
	const id = useId();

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
			<PhoneInput
				aria-invalid={isInvalid}
				data-slot='input-group'
				disabled={disabled}
				id={id}
				name={name}
				onChange={(val) => onChange?.(val)}
				readOnly={readOnly}
				required={required}
				value={value || undefined}
				{...rest}
			/>
		</FieldWrapper>
	);
};

export type FormPhoneFieldProps<U extends FieldValues, C, O = U> = Omit<
	PhoneFieldProps,
	'value' | 'onChange'
> & { control: Control<U, C, O>; fieldName: Path<U>; label: string };

export const FormPhoneField = <U extends FieldValues, C = unknown, O = U>(
	props: FormPhoneFieldProps<U, C, O>
) => {
	const { control, fieldName, type, ...rest } = props;
	const {
		field: { value, onChange, onBlur, disabled },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading: isFormLoading, defaultValues }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isFormLoading || disabled || props.disabled || props.isLoading;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;

	const handleChange = (val: Value) => {
		onChange?.(val || (props.required ? '' : null));
	};

	return (
		<PhoneField
			defaultCountry='ID'
			defaultCountrySearch='indonesia'
			defaultValue={defaultValues?.[fieldName]}
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onBlur={onBlur}
			onChange={handleChange}
			value={value}
		/>
	);
};
