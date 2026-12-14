'use client';

import { useId } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { Label } from '@/shared/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/shadcn/radio-group';
import { FieldWrapper } from './field-wrapper';

export type RadioGroupFieldProps = {
	label: string;
	value?: string | number | null;
	onChange?: (value: string) => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	items: { label: React.ReactNode; value: string | number }[];
	name?: string;
	className?: string;
};

export const RadioGroupField = (props: RadioGroupFieldProps) => {
	const {
		label,
		value,
		onChange,
		description,
		errorMessage,
		invalid,
		disabled,
		readOnly,
		items,
		name,
		required,
		className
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
			<RadioGroup
				className='flex gap-4'
				disabled={disabled}
				id={id}
				name={name}
				onValueChange={onChange}
				readOnly={readOnly}
				value={value !== undefined && value !== null ? String(value) : undefined}
			>
				{items.map((item) => (
					<div className='flex items-center space-x-2' key={String(item.value)}>
						<RadioGroupItem id={`${id}-${item.value}`} value={String(item.value)} />
						<Label htmlFor={`${id}-${item.value}`}>{item.label}</Label>
					</div>
				))}
			</RadioGroup>
		</FieldWrapper>
	);
};

export type FormRadioGroupFieldProps<U extends FieldValues, C, O = U> = Omit<
	RadioGroupFieldProps,
	'value' | 'onChange'
> & { control: Control<U, C, O>; fieldName: Path<U>; type?: 'string' | 'number' };

export const FormRadioGroupField = <U extends FieldValues, C = unknown, O = U>(
	props: FormRadioGroupFieldProps<U, C, O>
) => {
	const { control, fieldName, type = 'string', ...rest } = props;
	const {
		field: { value, onChange },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isLoading || props.disabled;

	const handleChange = (val: string) => {
		onChange(type === 'number' ? Number(val) : val);
	};

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;

	return (
		<RadioGroupField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onChange={handleChange}
			value={value}
		/>
	);
};
