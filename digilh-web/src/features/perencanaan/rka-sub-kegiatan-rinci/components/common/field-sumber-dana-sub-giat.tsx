'use client';

import { useEffect, useId, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import type { RkaSubGiatDanaRow } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from '@/shared/components/ui/shadcn/combobox';
import { cn } from '@/shared/utils/css';
import { formatCurrency } from '@/shared/utils/number';

export type SelectSumberDanaSubGiatProps = Omit<
	React.ComponentProps<typeof Combobox<RkaSubGiatDanaRow, false>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	items: RkaSubGiatDanaRow[];
	onChange?: (id: string | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: string | null;
	onValueChange?: (value: RkaSubGiatDanaRow | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	readOnly?: boolean;
};

export const SelectSumberDanaSubGiat = (props: SelectSumberDanaSubGiatProps) => {
	const {
		items,
		value,
		onChange,
		onBlur,
		onValueChange,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Sumber Dana',
		name = 'rkaSubGiatDanaId',
		showClear = true,
		emptyMessage = 'Sub kegiatan belum memiliki sumber dana',
		className,
		id,
		...rest
	} = props;

	const [selected, setSelected] = useState<RkaSubGiatDanaRow | null>(null);

	const handleChange = (item?: RkaSubGiatDanaRow | null) => {
		const nextItem = item || null;
		setSelected(nextItem);
		onValueChange?.(nextItem);
		onChange?.(nextItem?.id || null);
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: selected is synced from items and value
	useEffect(() => {
		if (!value) {
			setSelected(null);
			return;
		}
		const match = items.find((item) => item.id === value) || null;
		if (selected?.id !== match?.id) {
			setSelected(match);
		}
	}, [items, value]);

	const placeholder = _placeholder || `Pilih ${label}...`;

	return (
		<Combobox<RkaSubGiatDanaRow, false>
			autoHighlight
			limit={50}
			{...rest}
			disabled={disabled}
			items={items}
			itemToStringLabel={(item) => `${item.kode} - ${item.nama}`}
			itemToStringValue={(item) => item.id}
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
			<ComboboxContent align='start' className='min-w-72'>
				<ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
				<ComboboxList>
					{(item: RkaSubGiatDanaRow) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							<div className='flex w-full items-center justify-between gap-2'>
								<span>
									{item.kode} - {item.nama}
								</span>
								<span className='text-muted-foreground shrink-0 text-xs'>{formatCurrency(item.pagu)}</span>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormSumberDanaSubGiatFieldProps<U extends FieldValues> = Omit<
	SelectSumberDanaSubGiatProps,
	'value' | 'onChange' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	triggerClassName?: string;
	required?: boolean;
};

export const FormSumberDanaSubGiatField = <U extends FieldValues>(
	props: FormSumberDanaSubGiatFieldProps<U>
) => {
	const {
		fieldName,
		control,
		label = 'Sumber Dana',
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
			<SelectSumberDanaSubGiat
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
