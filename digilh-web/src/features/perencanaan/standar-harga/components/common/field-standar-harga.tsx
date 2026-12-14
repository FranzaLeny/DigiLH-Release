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
import { formatCurrency } from '@/shared/utils/number';
import { useStandarHargaDetail, useStandarHargaList } from '../../hooks';
import type { GetStandarHargaParams, StandarHargaListItem } from '../../types';

export type SelectStandarHargaProps = Omit<
	React.ComponentProps<typeof Combobox<StandarHargaListItem, false>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (id: string | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: string | null;
	params?: GetStandarHargaParams;
	onValueChange?: (value: StandarHargaListItem | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectStandarHarga = (props: SelectStandarHargaProps) => {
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
		label = 'Komponen Standar Harga',
		name = 'standarHargaId',
		showClear = true,
		emptyMessage = 'Komponen standar harga tidak ditemukan',
		className,
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<StandarHargaListItem | null>(null);
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			delay: 300,
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const canFetch = !disabled && !!params?.akunId && !!params?.tipeStandarHarga;
	const { data: resList, isFetching } = useStandarHargaList(
		{ limit: 50, tahun: params?.tahun || new Date().getFullYear(), search, ...params },
		{ enabled: canFetch }
	);

	useEffect(() => {
		if (resList?.meta?.totalPages !== undefined) {
			setTotalPages(resList.meta.totalPages);
		}
	}, [resList?.meta?.totalPages]);

	const { data: detailItem, isFetching: isFetchingDetail } = useStandarHargaDetail(
		value && !resList?.items?.some((item) => item.id === value) ? value : undefined
	);

	const mergedItems = useMemo(() => {
		const list = resList?.items ?? [];
		const baseItems =
			detailItem && !list.some((item) => item.id === detailItem.id) ? [detailItem, ...list] : list;
		return mergeSelectedItems({ items: baseItems, selected, isEqual: (a, b) => a.id === b.id });
	}, [resList?.items, detailItem, selected]);

	const effectiveLoading = propLoading ?? (isFetching || isFetchingDetail);

	const handleChange = (item?: StandarHargaListItem | null) => {
		const nextItem = item || null;
		setSelected(nextItem);
		onValueChange?.(nextItem);
		onChange?.(nextItem?.id || null);
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: selected is synced from mergedItems and value
	useEffect(() => {
		if (!value) {
			setSelected(null);
			return;
		}
		const match = mergedItems.find((item) => item.id === value) || null;
		if (match && selected?.id !== match.id) {
			setSelected(match);
		}
	}, [mergedItems, value]);

	const placeholder = _placeholder || `Pilih ${label}...`;

	return (
		<Combobox<StandarHargaListItem, false>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => `${item.kodeStandarHarga} - ${item.namaStandarHarga}`}
			itemToStringValue={(item) => item.id}
			limit={isAsyncSearch ? undefined : 50}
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
			<ComboboxContent align='start' className='min-w-80'>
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
					{(item: StandarHargaListItem) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							<div className='flex w-full flex-col gap-0.5'>
								<div className='font-medium'>
									{item.kodeStandarHarga} - {item.namaStandarHarga}
								</div>
								<div className='text-muted-foreground flex flex-wrap items-center gap-x-2 text-xs'>
									<span>{formatCurrency(item.harga)}</span>
									<span>/ {item.satuan}</span>
									{item.spek ? <span>• {item.spek}</span> : null}
								</div>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormStandarHargaFieldProps<U extends FieldValues> = Omit<
	SelectStandarHargaProps,
	'value' | 'onChange' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	triggerClassName?: string;
	required?: boolean;
};

export const FormStandarHargaField = <U extends FieldValues>(
	props: FormStandarHargaFieldProps<U>
) => {
	const {
		fieldName,
		control,
		label = 'Komponen Standar Harga',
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
			label={label}
			required={required}
		>
			<SelectStandarHarga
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
