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
import { useGetTahapanList } from '../../hooks';
import type { GetTahapanParams, TahapanListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectTahapanProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<TahapanListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetTahapanParams;
	onValueChange?: (value: ComboboxValueType<TahapanListItem, Multiple> | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectTahapan = <Multiple extends boolean | undefined>(
	props: SelectTahapanProps<Multiple>
) => {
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
		label = 'Tahapan',
		name = 'tahapan',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		className,
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<TahapanListItem, Multiple> | null>();
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resTahapan, isFetching } = useGetTahapanList({ limit: 1000, ...params, search });

	useEffect(() => {
		if (resTahapan?.meta?.totalPages !== undefined) {
			setTotalPages(resTahapan.meta.totalPages);
		}
	}, [resTahapan?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({
				items: resTahapan?.items || [],
				selected,
				isEqual: (a, b) => a.id === b.id
			}),
		[resTahapan?.items, selected]
	);

	const handleChange = (item?: ComboboxValueType<TahapanListItem, Multiple> | null | undefined) => {
		setSelected(item || null);
		onValueChange?.(item || null);
		if (Array.isArray(item)) {
			onChange?.(item?.map((v) => v.id) as ComboboxValueType<string, Multiple> | null);
		} else {
			onChange?.((item?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!value || (Array.isArray(value) && value.length === 0)) {
			setSelected(null);
			return;
		}
		if (!resTahapan?.items) return;
		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => s.id) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resTahapan.items.filter((item) => value.includes(item.id));
				if (matches.length > 0) {
					setSelected(matches as ComboboxValueType<TahapanListItem, Multiple>);
				}
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;

			if (currentId !== value) {
				const match = resTahapan.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<TahapanListItem, Multiple>);
				}
			}
		}
	}, [resTahapan, value]);

	const placeholder = _placeholder || `Pilih ${label}...`;

	return (
		<Combobox<TahapanListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => item.namaTahap}
			itemToStringValue={(item) => item.id}
			limit={isAsyncSearch ? undefined : 10}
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
				disabled={disabled}
				id={id}
				isLoading={effectiveLoading}
				onBlur={onBlur}
				placeholder={placeholder}
				readOnly={readOnly}
				showClear={canClear}
			/>
			<ComboboxContent align='start' className='min-w-64'>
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
					{(item: TahapanListItem) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							<div>
								<div>{item.namaTahap}</div>
								{item.statusTahap && (
									<div className='text-muted-foreground text-xs'>{item.statusTahap}</div>
								)}
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormTahapanFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<SelectTahapanProps<Multiple>, 'value' | 'onChange' | 'id'> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	triggerClassName?: string;
};

export const FormTahapanField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormTahapanFieldProps<U, Multiple>
) => {
	const {
		fieldName,
		control,
		label = 'Tahapan',
		description,
		disabled,
		readOnly,
		triggerClassName,
		className,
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
			? error?.message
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
			required={props.required}
		>
			<SelectTahapan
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
				value={value}
			/>
		</FieldWrapper>
	);
};
