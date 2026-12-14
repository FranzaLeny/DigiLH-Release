'use client';

import { useEffect, useId, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from '@/shared/components/ui/shadcn/combobox';
import { cn } from '@/shared/utils/css';
import { OBJEK_BELANJA_LIST } from '../../constants';
import type { ObjekBelanjaConfig } from '../../types';

export type SelectObjekBelanjaProps = Omit<
	React.ComponentProps<typeof Combobox<ObjekBelanjaConfig, false>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (value: string | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: string | null;
	onValueChange?: (value: ObjekBelanjaConfig | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	readOnly?: boolean;
};

export const SelectObjekBelanja = (props: SelectObjekBelanjaProps) => {
	const {
		value,
		onChange,
		onBlur,
		onValueChange,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Objek Belanja',
		name = 'jenisBl',
		showClear = true,
		emptyMessage = 'Objek belanja tidak ditemukan',
		className,
		id,
		...rest
	} = props;

	const [selected, setSelected] = useState<ObjekBelanjaConfig | null>(null);

	const handleChange = (item?: ObjekBelanjaConfig | null) => {
		const nextItem = item || null;
		setSelected(nextItem);
		onValueChange?.(nextItem);
		onChange?.(nextItem?.value || null);
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: selected is synced from value
	useEffect(() => {
		if (!value) {
			setSelected(null);
			return;
		}
		const match = OBJEK_BELANJA_LIST.find((item) => item.value === value) || null;
		if (selected?.value !== match?.value) {
			setSelected(match);
		}
	}, [value]);

	const placeholder = _placeholder || `Pilih ${label}...`;

	return (
		<Combobox<ObjekBelanjaConfig, false>
			autoHighlight
			limit={20}
			{...rest}
			disabled={disabled}
			items={[...OBJEK_BELANJA_LIST]}
			itemToStringLabel={(item) => item.label}
			itemToStringValue={(item) => item.value}
			modal={true}
			onInputValueChange={() => {}}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={selected}
			virtualized={false}
		>
			<ComboboxInput
				aria-invalid={invalid}
				className={cn(className)}
				disabled={disabled}
				id={id}
				name={name}
				onBlur={onBlur}
				placeholder={placeholder}
				readOnly={readOnly}
				showClear={canClear}
			/>
			<ComboboxContent align='start' className='min-w-80'>
				<ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
				<ComboboxList>
					{(item: ObjekBelanjaConfig) => (
						<ComboboxItem className='text-sm' key={item.value} unselectable='on' value={item}>
							<div className='flex w-full items-center justify-between gap-2'>
								<span>{item.label}</span>
								<Badge className='shrink-0 text-[10px]' variant='outline'>
									{item.requiresStandarHarga ? 'Standar Harga' : 'Manual'}
								</Badge>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormObjekBelanjaFieldProps<U extends FieldValues> = Omit<
	SelectObjekBelanjaProps,
	'value' | 'onChange' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	triggerClassName?: string;
	required?: boolean;
};

export const FormObjekBelanjaField = <U extends FieldValues>(
	props: FormObjekBelanjaFieldProps<U>
) => {
	const {
		fieldName,
		control,
		label = 'Objek Belanja',
		description,
		disabled,
		readOnly,
		triggerClassName,
		className,
		required,
		...rest
	} = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({
		control: control as Control<FieldValues>,
		name: fieldName as Path<FieldValues>
	});

	const id = useId();
	const isDisabled = isSubmitting || isFormLoading || disabled || disabledField;
	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error.message
			: Array.isArray(error)
				? error.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;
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
			<SelectObjekBelanja
				id={id}
				name={fieldName}
				{...rest}
				className={triggerClassName}
				disabled={isDisabled}
				inputRef={ref}
				invalid={isInvalid}
				label={label}
				onBlur={onBlur}
				onChange={onChange}
				readOnly={readOnly}
				value={value ?? null}
			/>
		</FieldWrapper>
	);
};
