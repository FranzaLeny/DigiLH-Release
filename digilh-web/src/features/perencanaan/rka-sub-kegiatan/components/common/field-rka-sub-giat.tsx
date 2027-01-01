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
} from '@/shared/components/ui/combobox';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';
import { formatCurrency } from '@/shared/utils/number';
import { removeEmptyKeys } from '@/shared/utils/object';
import { useGetRkaSubGiatList } from '../../hooks';
import type { GetRkaSubGiatListParams, RkaSubGiatListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectRkaSubGiatProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<RkaSubGiatListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: Nullable<GetRkaSubGiatListParams>;
	onValueChange?: (value: ComboboxValueType<RkaSubGiatListItem, Multiple> | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	keyValue?: 'id' | 'rkaSubGiatAktifId';
	readOnly?: boolean;
	isLoading?: boolean;
};
const checkParams = (params?: Nullable<GetRkaSubGiatListParams>) => {
	if (!params) return false;
	return !!(
		params.rkaGiatId ||
		params.rkaSkpdId ||
		((params.tahun || params.jadwalId) && (params.skpdId || params.subSkpdId))
	);
};
export const SelectRkaSubGiat = <Multiple extends boolean | undefined = false>(
	props: SelectRkaSubGiatProps<Multiple>
) => {
	const {
		value,
		onChange,
		onValueChange,
		onBlur,
		params,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Sub Kegiatan',
		name = 'rkaSubGiat',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		className,
		keyValue = 'id',
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<RkaSubGiatListItem, Multiple> | null>();
	const [totalPages, setTotalPages] = useState<number>();
	const isDisabled = useMemo(() => disabled || !checkParams(params), [params, disabled]);

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resData, isFetching } = useGetRkaSubGiatList(
		{ limit: 1000, ...removeEmptyKeys(params), search },
		{ enabled: !isDisabled }
	);

	useEffect(() => {
		if (resData?.meta?.totalPages !== undefined) {
			setTotalPages(resData.meta.totalPages);
		}
	}, [resData?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const getValue = (v: RkaSubGiatListItem) =>
		keyValue === 'rkaSubGiatAktifId' ? v.rkaSubGiatAktifId : v.id;

	const handleChange = (
		item?: ComboboxValueType<RkaSubGiatListItem, Multiple> | null | undefined
	) => {
		setSelected(item || null);
		onValueChange?.(item || null);
		if (Array.isArray(item)) {
			onChange?.(item?.map((v) => getValue(v)) as ComboboxValueType<string, Multiple> | null);
		} else {
			onChange?.((item ? getValue(item) : null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!value || (Array.isArray(value) && value.length === 0)) {
			setSelected(null);
			return;
		}
		if (!resData?.items) return;
		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => getValue(s)) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resData.items.filter((item) => value.includes(getValue(item) as string));
				if (matches.length > 0) {
					setSelected(matches as ComboboxValueType<RkaSubGiatListItem, Multiple>);
				}
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? getValue(selected) : null;

			if (currentId !== value) {
				const match = resData.items.find((item) => getValue(item) === value);
				if (match) {
					setSelected(match as ComboboxValueType<RkaSubGiatListItem, Multiple>);
				}
			}
		}
	}, [resData, value, keyValue]);

	const placeholder = _placeholder || `Pilih ${label}...`;
	const sortedItems = useMemo(() => {
		if (!resData?.items) return [];
		return resData?.items?.toSorted((a, b) => {
			const aHasPagu = a.pagu > 0;
			const bHasPagu = b.pagu > 0;

			if (aHasPagu && !bHasPagu) return -1;
			if (!aHasPagu && bHasPagu) return 1;

			const kodeA = `${a.kodeSubSkpd}${a.kodeSkpd}${a.kodeSubGiat}`;
			const kodeB = `${b.kodeSubSkpd}${b.kodeSkpd}${b.kodeSubGiat}`;
			return kodeA.localeCompare(kodeB);
		});
	}, [resData?.items]);

	const mergedItems = useMemo(
		() => mergeSelectedItems({ items: sortedItems, selected, isEqual: (a, b) => a.id === b.id }),
		[sortedItems, selected]
	);

	return (
		<Combobox<RkaSubGiatListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={isDisabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => `${item.kodeSubGiat} ${item.namaSubGiat} `}
			itemToStringValue={(item) => `${item.kodeSubGiat} ${item.namaSubGiat} `}
			modal={true}
			onInputValueChange={isAsyncSearch ? handleInputValueChange : rest.onInputValueChange}
			onOpenChange={isAsyncSearch ? handleOpenChange : rest.onOpenChange}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={selected || null}
			virtualized={false}
		>
			<ComboboxInput
				aria-invalid={invalid}
				className={cn(className)}
				disabled={isDisabled}
				id={id}
				isLoading={effectiveLoading}
				onBlur={onBlur}
				placeholder={placeholder}
				readOnly={readOnly}
				showClear={canClear}
			/>
			<ComboboxContent
				align='start'
				className='w-[min(max(32rem,var(--anchor-width)),var(--available-width))] min-w-0'
			>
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
					{(item: RkaSubGiatListItem) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							<div className='min-w-0 flex-1 leading-snug wrap-break-word whitespace-normal'>
								{item.kodeSubGiat} {item.namaSubGiat} {formatCurrency(item.pagu)}
								<span className='text-muted-foreground text-xs'>
									{' '}
									({item.namaSubSkpd || item.namaSkpd})
								</span>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type RkaSubGiatField<Multiple extends boolean | undefined = false> = Omit<
	SelectRkaSubGiatProps<Multiple>,
	'id'
> & {
	label?: string;
	description?: string;
	keyValue?: 'id' | 'rkaSubGiatAktifId';
	triggerClassName?: string;
	errorMessage?: string;
	isInvalid?: boolean;
};

export const RkaSubGiatField = <Multiple extends boolean | undefined = false>(
	props: RkaSubGiatField<Multiple>
) => {
	const {
		label = 'Sub Kegiatan',
		description,
		keyValue = 'id',
		className,
		triggerClassName,
		errorMessage,
		isInvalid,
		...rest
	} = props;

	const id = useId();

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={props.required}
		>
			<SelectRkaSubGiat id={id} {...rest} className={triggerClassName} keyValue={keyValue} />
		</FieldWrapper>
	);
};

type FormRkaSubGiatFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<RkaSubGiatField<Multiple>, 'value' | 'onChange' | 'id'> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	keyValue?: 'id' | 'rkaSubGiatAktifId';
	triggerClassName?: string;
};

export const FormRkaSubGiatField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormRkaSubGiatFieldProps<U, Multiple>
) => {
	const {
		fieldName,
		control,
		label = 'Sub Kegiatan',
		description,
		disabled,
		readOnly,
		keyValue = 'id',
		className,
		triggerClassName,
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

	const isDisabled = isSubmitting || isFormLoading || disabled || disabledField || props.isLoading;
	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;
	const isInvalid = invalid || !!errorMessage;

	return (
		<RkaSubGiatField
			name={fieldName}
			{...rest}
			className={className}
			description={description}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			isInvalid={isInvalid}
			keyValue={keyValue}
			label={label}
			onBlur={onBlur}
			onChange={onChange}
			readOnly={readOnly}
			triggerClassName={triggerClassName}
			value={value}
		/>
	);
};
