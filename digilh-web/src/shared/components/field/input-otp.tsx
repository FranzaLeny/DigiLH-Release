'use client';

import { useId } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { InputOTP, InputOTPGroup, InputOTPSlot } from '../ui/shadcn/input-otp';
import { FieldWrapper } from './field-wrapper';

export type FormInputOTPProps<U extends FieldValues, C, O = U> = {
	control: Control<U, C, O>;
	fieldName: Path<U>;
	label: string;
	description?: string;
	required?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	className?: string;
	maxLength?: number;
};

export const FormInputOTP = <U extends FieldValues, C = unknown, O = U>(
	props: FormInputOTPProps<U, C, O>
) => {
	const {
		control,
		fieldName,
		label,
		description,
		required,
		className,
		maxLength = 6,
		readOnly
	} = props;
	const id = useId();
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
		const val = value || (required ? '' : null);
		onChange(val);
	};

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={invalid}
			label={label}
			required={required}
		>
			<InputOTP
				disabled={isDisabled}
				id={id}
				maxLength={maxLength}
				onBlur={onBlur}
				onChange={handleChange}
				readOnly={readOnly}
				ref={ref}
				value={value || ''}
			>
				<InputOTPGroup className='inline-flex'>
					{Array.from({ length: maxLength }).map((_, index) => (
						<InputOTPSlot index={index} key={index} />
					))}
				</InputOTPGroup>
			</InputOTP>
		</FieldWrapper>
	);
};
