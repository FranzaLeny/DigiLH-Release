'use client';

import { useEffect, useId, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import {
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	Select as SelectUi,
	SelectValue
} from '../ui/shadcn/select';
import { FieldWrapper } from './field-wrapper';

export type Option<V extends string | number = string> = { label: string; value: V };

type SelectValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

type SelectProps<
	T extends 'string' | 'number' = 'string',
	V extends T extends 'number' ? number : string = T extends 'number' ? number : string,
	O extends Option<V> = Option<V>,
	M extends boolean | undefined = false
> = Omit<React.ComponentProps<typeof SelectUi<O, M>>, 'items' | 'value' | 'children'> & {
	type?: T;
	placeholder?: string;
	label?: string;
	invalid?: boolean;
	items: O[];
	value?: SelectValueType<V, M> | null;
	onBlur?: () => void;
	onChange?: (value: SelectValueType<V, M> | null) => void;
	onValueChange?: (value: SelectValueType<O, M> | null) => void;
	triggerClassName?: string;
	id?: string;
	isLoading?: boolean;
};

export const Select = <
	T extends 'string' | 'number' = 'string',
	V extends T extends 'number' ? number : string = T extends 'number' ? number : string,
	O extends Option<V> = Option<V>,
	M extends boolean | undefined = false
>(
	props: SelectProps<T, V, O, M>
) => {
	const {
		invalid,
		items = [],
		disabled,
		readOnly,
		required,
		name,
		label,
		onBlur,
		value,
		onValueChange,
		onChange,
		placeholder: _placeholder,
		triggerClassName,
		id: propId,
		isLoading,
		...rest
	} = props;
	const generatedId = useId();
	const id = propId ?? generatedId;

	const isInvalid = invalid;

	const [selectedItem, setSelectedItem] = useState<SelectValueType<O, M> | null>(null);
	const placeholder = _placeholder ?? (label ? `Cari ${label}...` : 'Pilih opsi...');
	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected>
	useEffect(() => {
		if (!items) return;

		if (value === null || value === undefined) {
			if (selectedItem !== null) {
				setSelectedItem(null);
			}
			return;
		}

		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selectedItem) ? selectedItem.map((s) => s.value) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = items.filter((item) => value.includes(item.value));
				setSelectedItem(matches as SelectValueType<O, M>);
			}
		} else {
			const currentValue = selectedItem && !Array.isArray(selectedItem) ? selectedItem.value : null;

			if (currentValue !== value) {
				const match = items.find((item) => item.value === value);
				setSelectedItem((match as SelectValueType<O, M>) || null);
			}
		}
	}, [items, value]);

	const handleChange = (item: SelectValueType<O, M> | null) => {
		setSelectedItem(item || null);
		onValueChange?.(item);
		if (Array.isArray(item)) {
			onChange?.(item?.map((v) => v.value) as SelectValueType<V, M>);
		} else {
			onChange?.(item?.value as SelectValueType<V, M>);
		}
	};

	return (
		<SelectUi
			disabled={disabled || isLoading}
			name={name}
			readOnly={readOnly}
			{...rest}
			onValueChange={handleChange}
			value={selectedItem || null}
		>
			<SelectTrigger
				aria-invalid={isInvalid}
				className={triggerClassName}
				id={id}
				isLoading={isLoading}
				onBlur={onBlur}
			>
				{selectedItem ? <SelectValue /> : placeholder}
			</SelectTrigger>
			<SelectContent>
				<SelectGroup>
					<SelectLabel>{label ? `Pilih ${label}` : 'Pilih Opsi'}</SelectLabel>
					{!required && <SelectItem value={null}>-</SelectItem>}
					{items.map((item) => (
						<SelectItem key={item.value} value={item}>
							{item.label}
						</SelectItem>
					))}
				</SelectGroup>
			</SelectContent>
		</SelectUi>
	);
};

type BaseSelectFieldProps<
	T extends 'string' | 'number' = 'string',
	V extends T extends 'number' ? number : string = T extends 'number' ? number : string,
	O extends Option<V> = Option<V>,
	M extends boolean | undefined = false
> = Omit<SelectProps<T, V, O, M>, 'label' | 'items' | 'value' | 'children' | 'id'> & {
	type?: T;
	label: string;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	items: O[];
	value?: SelectValueType<V, M> | null;
	onBlur?: () => void;
	onChange?: (value: SelectValueType<V, M> | null) => void;
	onValueChange?: (value: SelectValueType<O, M> | null) => void;
	className?: string;
	isLoading?: boolean;
};

export const SelectField = <
	T extends 'string' | 'number' = 'string',
	V extends T extends 'number' ? number : string = T extends 'number' ? number : string,
	O extends Option<V> = Option<V>,
	M extends boolean | undefined = false
>(
	props: BaseSelectFieldProps<T, V, O, M>
) => {
	const { description, errorMessage, invalid, className, isLoading, disabled, ...rest } = props;
	const id = useId();

	const isInvalid = invalid || !!errorMessage;

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={rest.label}
			required={rest.required}
		>
			<Select disabled={disabled} id={id} invalid={isInvalid} isLoading={isLoading} {...rest} />
		</FieldWrapper>
	);
};

export type FormSelectFieldProps<
	F extends FieldValues,
	Ctx,
	CT = F,
	T extends 'string' | 'number' = 'string',
	V extends T extends 'number' ? number : string = T extends 'number' ? number : string,
	O extends Option<V> = Option<V>,
	M extends boolean | undefined = false
> = BaseSelectFieldProps<T, V, O, M> & { control: Control<F, Ctx, CT>; fieldName: Path<F> };

export const FormSelectField = <
	F extends FieldValues,
	Ctx,
	CT = F,
	T extends 'string' | 'number' = 'string',
	V extends T extends 'number' ? number : string = T extends 'number' ? number : string,
	O extends Option<V> = Option<V>,
	M extends boolean | undefined = false
>(
	props: FormSelectFieldProps<F, Ctx, CT, T, V, O, M>
) => {
	const { control, fieldName, ...rest } = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isFormLoading || disabled || props.disabled || props.isLoading;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error.message
			: Array.isArray(error)
				? error
						.map((i) => (typeof i?.message === 'string' ? i.message : ''))
						.filter(Boolean)
						.join(', ') || 'Pilihan tidak valid'
				: 'Pilihan tidak valid'
		: undefined;

	const handleChange = (item: SelectValueType<V, M> | null) => {
		if (Array.isArray(item)) {
			onChange?.(item);
		} else if (item !== null && item !== undefined && item !== '') {
			onChange?.(item);
		} else {
			const emptyValue = props.required
				? props.type === 'number'
					? (0 as number)
					: ('' as string)
				: null;
			onChange?.(emptyValue as SelectValueType<V, M> | null);
		}
	};
	return (
		<SelectField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			onBlur={onBlur}
			onChange={handleChange}
			value={value}
		/>
	);
};
