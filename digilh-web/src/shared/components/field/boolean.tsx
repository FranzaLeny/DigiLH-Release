'use client';

import { useId, useMemo } from 'react';
import {
	type Control,
	type FieldPath,
	type FieldPathValue,
	type FieldValues,
	useController
} from 'react-hook-form';

import { Label } from '@/shared/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/shadcn/radio-group';
import { FieldWrapper } from './field-wrapper';

export type BooleanFieldProps = {
	label: string;
	value?: boolean | null;
	onChange?: (value: boolean) => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	titles?: [string, string];
	name?: string;
	className?: string;
};

export const BooleanField = (props: BooleanFieldProps) => {
	const {
		label,
		value,
		onChange,
		description,
		errorMessage,
		invalid,
		disabled,
		readOnly,
		titles = ['Ya', 'Tidak'],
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
				className='flex h-9 gap-4'
				disabled={disabled}
				name={name}
				onValueChange={(v) => onChange?.(v === 'true')}
				readOnly={readOnly}
				value={value === true ? 'true' : value === false ? 'false' : undefined}
			>
				<div className='flex items-center space-x-2'>
					<RadioGroupItem
						disabled={disabled}
						id={`${id}-true`}
						onChange={() => {}}
						readOnly={readOnly}
						value='true'
					/>
					<Label htmlFor={`${id}-true`}>{titles[0]}</Label>
				</div>
				<div className='flex items-center space-x-2'>
					<RadioGroupItem
						disabled={disabled}
						id={`${id}-false`}
						onChange={() => {}}
						readOnly={readOnly}
						value='false'
					/>
					<Label htmlFor={`${id}-false`}>{titles[1]}</Label>
				</div>
			</RadioGroup>
		</FieldWrapper>
	);
};

type FieldPathBoolean<T extends FieldValues, U extends boolean | number | string | unknown> = {
	[K in FieldPath<T>]: FieldPathValue<T, K> extends U | undefined | null ? K : never;
}[FieldPath<T>];

type TypeName<
	T extends FieldValues,
	U extends 'boolean' | 'number' | 'string' | undefined
> = U extends 'number'
	? FieldPathBoolean<T, number>
	: U extends 'string'
		? FieldPathBoolean<T, string>
		: FieldPathBoolean<T, boolean>;

export type FormBooleanFieldProps<
	T extends FieldValues,
	C,
	O = T,
	U extends 'boolean' | 'number' | 'string' | undefined = 'boolean'
> = Omit<BooleanFieldProps, 'value' | 'onChange'> & {
	control: Control<T, C, O>;
	fieldName: TypeName<T, U>;
	type?: U;
};

export const FormBooleanField = <
	T extends FieldValues,
	C = unknown,
	O = T,
	U extends 'boolean' | 'number' | 'string' | undefined = 'boolean'
>(
	props: FormBooleanFieldProps<T, C, O, U>
) => {
	const { control, fieldName, type = 'boolean', ...rest } = props;
	const {
		field: { value, onChange },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isLoading || props.disabled;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;
	const handleChange = (value: boolean) => {
		if (type === 'boolean') {
			onChange?.(value);
		} else if (type === 'number') {
			onChange?.(value ? 1 : 0);
		} else if (type === 'string') {
			onChange?.(value ? 'true' : 'false');
		}
	};
	const _value = useMemo(() => {
		if (type !== 'boolean' && typeof value !== 'undefined') {
			if (type === 'number') {
				return value === 1;
			} else if (type === 'string') {
				return value === 'true';
			}
		} else {
			return value;
		}
	}, [value, type]);

	return (
		<BooleanField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onChange={handleChange}
			value={_value}
		/>
	);
};
