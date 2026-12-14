'use client';

import { XIcon } from 'lucide-react';
import { useId } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupTextarea
} from '../ui/shadcn/input-group';
import { FieldWrapper } from './field-wrapper';

export type TextareaFieldProps = Omit<React.ComponentProps<'textarea'>, 'children' | 'id'> & {
	label: string;
	value?: string | number | readonly string[] | undefined | null;
	onValueChange?: (value: string) => void;
	onClear?: () => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	isClearable?: boolean;
};

export const TextareaField = (props: TextareaFieldProps) => {
	const {
		label,
		value,
		onValueChange,
		onClear,
		description,
		errorMessage,
		invalid,
		isClearable = true,
		disabled,
		readOnly,
		required,
		name,
		className,
		onChange: onChangeProp,
		...rest
	} = props;
	const id = useId();
	const canClear = isClearable && !disabled && !readOnly;
	const hasValue = value !== null && value !== undefined && value !== '';

	const handleClear = () => {
		if (!canClear) return;
		typeof onClear === 'function' ? onClear() : onValueChange?.('');
	};

	const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
		if (readOnly || disabled) return;
		onChangeProp?.(e);
		const { value: inputValue } = e.target;
		onValueChange?.(inputValue);
	};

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
			<InputGroup>
				<InputGroupTextarea
					autoComplete='on'
					placeholder={`Masukkan ${label} ...`}
					rows={1}
					{...rest}
					aria-invalid={isInvalid}
					className='h-fit max-h-32 min-h-9 resize-y py-0 pt-2 pb-2'
					disabled={disabled}
					id={id}
					name={name}
					onChange={handleChange}
					readOnly={readOnly}
					value={value ?? ''}
				/>

				{canClear && hasValue && (
					<InputGroupAddon align='inline-end'>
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
					</InputGroupAddon>
				)}
			</InputGroup>
		</FieldWrapper>
	);
};

export type FormTextareaFieldProps<U extends FieldValues, C, O = U> = Omit<
	TextareaFieldProps,
	'value' | 'onChange'
> & { control: Control<U, C, O>; fieldName: Path<U> };

export const FormTextareaField = <U extends FieldValues, C = unknown, O = U>(
	props: FormTextareaFieldProps<U, C, O>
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
			? error.message
			: Array.isArray(error)
				? error
						.map((i) => (typeof i?.message === 'string' ? i.message : ''))
						.filter(Boolean)
						.join(', ') || 'Input tidak valid'
				: 'Input tidak valid'
		: undefined;
	const handleChange = (value?: string) => {
		onValueChange?.(value || '');
		const val = value || (props.required ? '' : null);
		onChange(val);
	};
	const handleClear = () => {
		onClear?.();
		onChange(props.required ? '' : null);
	};

	return (
		<TextareaField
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
