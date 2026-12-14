'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import { useEffect, useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from '@/shared/components/ui/shadcn/combobox';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';
import { useSatuanList } from '../../hooks';
import type { GetSatuanParams, SatuanPerencanaanListItem } from '../../types';

export type SelectSatuanProps = Omit<
	React.ComponentProps<typeof Combobox<SatuanPerencanaanListItem, false>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (namaSatuan: string | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: string | null;
	params?: GetSatuanParams;
	onValueChange?: (value: SatuanPerencanaanListItem | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectSatuan = (props: SelectSatuanProps) => {
	const {
		value,
		onChange,
		onBlur,
		onValueChange,
		params,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Satuan',
		name = 'satuan',
		showClear = true,
		emptyMessage = 'Satuan tidak ditemukan',
		className,
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<SatuanPerencanaanListItem | null>(null);
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resSatuan, isFetching } = useSatuanList({ limit: 1000, ...params, search });

	useEffect(() => {
		if (resSatuan?.meta?.totalPages !== undefined) {
			setTotalPages(resSatuan.meta.totalPages);
		}
	}, [resSatuan?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({
				items: resSatuan?.items || [],
				selected,
				isEqual: (a, b) => a.namaSatuan.toLowerCase() === b.namaSatuan.toLowerCase()
			}),
		[resSatuan?.items, selected]
	);

	const handleChange = (item?: SatuanPerencanaanListItem | null) => {
		const nextItem = item || null;
		setSelected(nextItem);
		onValueChange?.(nextItem);
		onChange?.(nextItem?.namaSatuan || null);
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: selected is synced from resSatuan and value
	useEffect(() => {
		if (!value) {
			setSelected(null);
			return;
		}
		if (!resSatuan?.items) return;
		const match =
			resSatuan.items.find((item) => item.namaSatuan.toLowerCase() === value.toLowerCase()) || null;
		if (match) {
			if (selected?.namaSatuan !== match.namaSatuan) {
				setSelected(match);
			}
		} else if (!selected || selected.namaSatuan.toLowerCase() !== value.toLowerCase()) {
			setSelected({ id: value, namaSatuan: value, status: 1 });
		}
	}, [resSatuan, value]);

	const placeholder = _placeholder || `Pilih ${label}...`;

	return (
		<Combobox<SatuanPerencanaanListItem, false>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) =>
				item.namaSatuan.toLowerCase() === val.namaSatuan.toLowerCase()
			}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => item.namaSatuan}
			itemToStringValue={(item) => item.namaSatuan}
			limit={isAsyncSearch ? undefined : 20}
			modal={true}
			onInputValueChange={isAsyncSearch ? handleInputValueChange : rest.onInputValueChange}
			onOpenChange={isAsyncSearch ? handleOpenChange : rest.onOpenChange}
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
				isLoading={effectiveLoading}
				name={name}
				onBlur={onBlur}
				placeholder={placeholder}
				readOnly={readOnly}
				showClear={canClear}
			/>
			<ComboboxContent align='start' className='min-w-48'>
				<ComboboxBase.Status>
					{isFetching ? (
						<div className='flex items-center justify-center gap-2 py-1 pr-5 pl-2 text-sm leading-5'>
							<Spinner />
							Mencari...
						</div>
					) : null}
				</ComboboxBase.Status>
				{!isFetching && <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>}
				<ComboboxList>
					{(item: SatuanPerencanaanListItem) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							{item.namaSatuan}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormSatuanFieldProps<U extends FieldValues> = Omit<
	SelectSatuanProps,
	'value' | 'onChange' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	triggerClassName?: string;
	required?: boolean;
	hideLabel?: boolean;
};

export const FormSatuanField = <U extends FieldValues>(props: FormSatuanFieldProps<U>) => {
	const {
		fieldName,
		control,
		label = 'Satuan',
		description,
		disabled,
		readOnly,
		triggerClassName,
		className,
		required,
		hideLabel,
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
	const isDisabled = isSubmitting || isFormLoading || disabled || disabledField || props.isLoading;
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
			label={hideLabel ? '' : label}
			required={required}
		>
			<SelectSatuan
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
