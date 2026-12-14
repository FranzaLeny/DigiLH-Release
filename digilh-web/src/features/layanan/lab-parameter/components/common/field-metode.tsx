'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger
} from '@/shared/components/ui/shadcn/combobox';
import { cn } from '@/shared/utils/css';
import type { LabMetodeParameterItem } from '../../types';

export type SelectMetodeProps = Omit<
	React.ComponentProps<typeof Combobox<LabMetodeParameterItem, false>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'children' | 'id' | 'filter'
> & {
	id?: string;
	items?: LabMetodeParameterItem[];
	onChange?: (id: string | null) => void;
	onValueChange?: (metode: LabMetodeParameterItem | null) => void;
	onBlur?: () => void;
	label?: string | React.ReactNode;
	name?: string;
	value?: string | null;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	variant?: React.ComponentProps<typeof Button>['variant'];
	filter?: (data: LabMetodeParameterItem) => boolean;
	isLoading?: boolean;
};

export const SelectMetode = (props: SelectMetodeProps) => {
	const {
		value,
		items = [],
		onChange,
		onValueChange,
		onBlur,
		disabled,
		readOnly,
		invalid,
		variant = 'outline',
		placeholder: _placeholder,
		label = 'Metode Analisis',
		name: _name = 'metode',
		showClear = true,
		emptyMessage = 'Tidak ada metode terdaftar',
		searchInPopup = false,
		className,
		id,
		filter = () => true,

		isLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<LabMetodeParameterItem | null>();

	const handleChange = (metode?: LabMetodeParameterItem | null) => {
		setSelected(metode || null);
		onValueChange?.(metode || null);
		onChange?.(metode?.id || null);
	};

	const isItemsEmpty = !items || items.length === 0;
	const isDisabled = disabled || isItemsEmpty;
	const canClear = showClear && !readOnly && !isDisabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: sync selected value
	useEffect(() => {
		if (!items.length || !value) {
			if (!value) setSelected(null);
			return;
		}

		const currentId = selected?.id;
		if (currentId !== value) {
			const match = items.find((item) => item.id === value);
			setSelected(match || null);
			if (match) {
				onValueChange?.(match);
			}
		}
	}, [items, value]);

	const stringLabel = typeof label === 'string' ? label : '';
	const placeholder =
		_placeholder ||
		(isItemsEmpty
			? 'Pilih parameter terlebih dahulu...'
			: searchInPopup
				? `Cari ${stringLabel}...`
				: `Pilih ${stringLabel}...`);

	const sortedData = useMemo(() => {
		return items.toSorted((a, b) => a.namaMetode.localeCompare(b.namaMetode)).filter(filter);
	}, [items, filter]);

	return (
		<Combobox<LabMetodeParameterItem, false>
			autoHighlight
			limit={10}
			{...rest}
			disabled={isDisabled}
			items={sortedData}
			itemToStringLabel={(item) => item.namaMetode}
			itemToStringValue={(item) => item.namaMetode}
			modal={true}
			onInputValueChange={() => {}}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={selected || null}
			virtualized={false}
		>
			{searchInPopup ? (
				<ComboboxTrigger
					className={cn(className)}
					isLoading={isLoading}
					render={<Button disabled={isDisabled || readOnly} variant={variant} />}
				>
					{label}
				</ComboboxTrigger>
			) : (
				<ComboboxInput
					aria-invalid={invalid}
					className={cn(className)}
					disabled={isDisabled}
					id={id}
					isLoading={isLoading}
					onBlur={onBlur}
					placeholder={placeholder}
					readOnly={readOnly}
					showClear={canClear}
				/>
			)}
			<ComboboxContent align='start' className='min-w-64'>
				{searchInPopup && (
					<ComboboxInput
						aria-invalid={invalid}
						disabled={isDisabled}
						id={id}
						isLoading={isLoading}
						onBlur={onBlur}
						placeholder={placeholder}
						showClear={canClear}
						showTrigger={false}
					/>
				)}

				<ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
				<ComboboxList>
					{(item: LabMetodeParameterItem) => (
						<ComboboxItem key={item.id} unselectable='on' value={item}>
							<div className='leading-snug'>
								<div className='font-medium'>{item.namaMetode}</div>
								{!!item.keterangan && (
									<div className='text-muted-foreground text-xs'>{item.keterangan}</div>
								)}
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type MetodeFieldProps = Omit<SelectMetodeProps, 'value' | 'onChange'> & {
	id?: string;
	label?: string;
	description?: string;
	required?: boolean;
	value?: string | null;
	onChange?: (id: string | null) => void;
	onClear?: () => void;
	errorMessage?: string;
	triggerClassName?: string;
};

export const MetodeField = (props: MetodeFieldProps) => {
	const {
		name,
		label = 'Metode Analisis',
		description,
		disabled,
		readOnly,
		required,
		invalid,
		errorMessage,
		className,
		triggerClassName,
		id: customId,
		...rest
	} = props;
	const generatedId = useId();
	const id = customId || generatedId;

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
			<SelectMetode
				id={id}
				{...rest}
				className={triggerClassName}
				disabled={disabled}
				invalid={isInvalid}
				label={label}
				name={name}
				readOnly={readOnly}
			/>
		</FieldWrapper>
	);
};

export type FormMetodeFieldProps<U extends FieldValues> = Omit<
	MetodeFieldProps,
	'value' | 'onChange' | 'onBlur' | 'invalid' | 'inputRef' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	items?: LabMetodeParameterItem[];
	onValueChange?: (metode: LabMetodeParameterItem | null) => void;
};

export const FormMetodeField = <U extends FieldValues>(props: FormMetodeFieldProps<U>) => {
	const {
		fieldName,
		control,
		label = 'Metode Analisis',
		description,
		disabled,
		items = [],
		...rest
	} = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName, exact: true });

	const isItemsEmpty = !items || items.length === 0;
	const isDisabled =
		isSubmitting || isFormLoading || disabled || disabledField || props.isLoading || isItemsEmpty;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;
	const isInvalid = invalid || !!errorMessage;

	return (
		<MetodeField
			name={fieldName}
			{...rest}
			description={description}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			invalid={isInvalid}
			items={items}
			label={label}
			onBlur={onBlur}
			onChange={onChange}
			required={props.required}
			value={value}
		/>
	);
};
