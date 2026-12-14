'use client';

import { EyeIcon, EyeOffIcon, XIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '../ui/shadcn/input-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/shadcn/tooltip';
import { FieldWrapper } from './field-wrapper';

export type TextFieldProps = Omit<React.ComponentProps<'input'>, 'children' | 'id'> & {
	label: string;
	value?: string | number | readonly string[] | undefined | null;
	onValueChange?: (value: string) => void;
	onClear?: () => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	showClear?: boolean;
	isClearable?: boolean;
};

export const TextField = (props: TextFieldProps) => {
	const {
		label,
		value,
		onValueChange,
		description,
		errorMessage,
		showClear = true,
		type = 'text',
		disabled,
		readOnly,
		required,
		className,
		invalid,
		onClear,
		onChange: onChangeProp,
		isClearable,
		...rest
	} = props;
	const id = useId();
	const [inputType, setInputType] = useState(type);
	const canClear = showClear && !disabled && !readOnly;
	const hasValue = value !== null && value !== undefined && value !== '';
	const handleClear = () => {
		if (!canClear) return;
		typeof onClear === 'function' ? onClear() : onValueChange?.('');
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (readOnly || disabled) return;
		onChangeProp?.(e);
		const { value } = e.target;
		onValueChange?.(value ?? '');
	};

	const isPasswordInput = type === 'password';

	const toggleType = () => {
		setInputType((old) => (old === type ? 'text' : type));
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
				<InputGroupInput
					autoComplete='on'
					disabled={disabled}
					placeholder={type === 'password' ? `••••••••` : `Masukkan ${label} ...`}
					{...rest}
					aria-invalid={isInvalid}
					id={id}
					onChange={handleChange}
					readOnly={readOnly}
					type={inputType}
					value={value ?? ''}
				/>

				{((canClear && hasValue) || isPasswordInput) && (
					<InputGroupAddon align='inline-end'>
						{canClear && hasValue && (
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
						{isPasswordInput && (
							<Tooltip>
								<TooltipTrigger
									render={
										<InputGroupButton
											aria-label='type-toggle'
											className='ml-auto rounded-full'
											onClick={toggleType}
											size='icon-xs'
											tabIndex={-1}
											variant='ghost'
										/>
									}
								>
									{inputType === type ? <EyeIcon /> : <EyeOffIcon />}
								</TooltipTrigger>
								<TooltipContent>
									<p>{inputType === type ? 'Lihat' : 'Sembunyikan'}</p>
								</TooltipContent>
							</Tooltip>
						)}
					</InputGroupAddon>
				)}
			</InputGroup>
		</FieldWrapper>
	);
};

export type FormTextFieldProps<U extends FieldValues, C, O = U> = Omit<
	TextFieldProps,
	'value' | 'onChange'
> & { control: Control<U, C, O>; fieldName: Path<U> };

export const FormTextField = <U extends FieldValues, C = unknown, O = U>(
	props: FormTextFieldProps<U, C, O>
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
		<TextField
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
