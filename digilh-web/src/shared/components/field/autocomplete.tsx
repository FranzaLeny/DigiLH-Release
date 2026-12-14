'use client';

import { useId } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteEmpty,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteList
} from '../ui/autocomplete';
import { FieldWrapper } from './field-wrapper';

export type AutocompleteFieldProps = Omit<
	React.ComponentProps<typeof Autocomplete>,
	'type' | 'children' | 'id'
> & {
	label: string;
	onBlur?: () => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	showClear?: boolean;
	placeholder?: string;
	className?: string;
};

export const AutocompleteField = (props: AutocompleteFieldProps) => {
	const {
		label,
		onBlur,
		description,
		errorMessage,
		showClear = true,
		invalid,
		value,
		name,
		placeholder: _placeholder,
		className,
		...rest
	} = props;
	const id = useId();
	const isInvalid = invalid || !!errorMessage;
	const canClear = showClear && !rest.disabled && !rest.readOnly;

	const placeholder = _placeholder || `Cari ${label}...`;

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={rest.required}
		>
			<Autocomplete autoHighlight modal {...rest} value={value || ''}>
				<AutocompleteInput
					aria-invalid={isInvalid}
					disabled={rest.disabled}
					id={id}
					name={name}
					onBlur={onBlur}
					placeholder={placeholder}
					readOnly={rest.readOnly}
					showClear={canClear}
				/>
				<AutocompleteContent>
					<AutocompleteEmpty>Tidak ditemukan hasil</AutocompleteEmpty>
					<AutocompleteList>
						{(item: string) => (
							<AutocompleteItem key={item} value={item}>
								{item}
							</AutocompleteItem>
						)}
					</AutocompleteList>
				</AutocompleteContent>
			</Autocomplete>
		</FieldWrapper>
	);
};

export type FormAutocompleteFieldProps<U extends FieldValues, C, O = U> = Omit<
	AutocompleteFieldProps,
	'value' | 'inputRef' | 'onBlur' | 'invalid' | 'errorMessage' | 'description'
> & { control: Control<U, C, O>; fieldName: Path<U>; items: string[] };

export const FormAutocompleteField = <U extends FieldValues, C = unknown, O = U>(
	props: FormAutocompleteFieldProps<U, C, O>
) => {
	const { control, fieldName, onValueChange, ...rest } = props;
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
	const handleChange: AutocompleteFieldProps['onValueChange'] = (value, event) => {
		onValueChange?.(value, event);
		const val = value || (props.required ? '' : null);
		onChange(val);
	};
	return (
		<AutocompleteField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			invalid={invalid}
			onBlur={onBlur}
			onValueChange={handleChange}
			value={value}
		/>
	);
};
