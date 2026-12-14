'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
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
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';
import { removeEmptyKeys } from '@/shared/utils/object';
import { useGetRkaSkpdList } from '../../hooks';
import type { GetRkaSkpdParams, RkaSkpdListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectRkaSkpdProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<RkaSkpdListItem, Multiple>>,
	'value' | 'onValueChange' | 'items' | 'virtualized' | 'children' | 'id' | 'defaultInputValue'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onValueChange?: (value?: ComboboxValueType<RkaSkpdListItem, Multiple> | null) => void;
	defaultValue?: ComboboxValueType<RkaSkpdListItem, Multiple> | null;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params: Nullable<GetRkaSkpdParams>;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectRkaSkpd = <Multiple extends boolean | undefined = false>(
	props: SelectRkaSkpdProps<Multiple>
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
		label = 'SKPD',
		name = 'rkaSkpd',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		searchInPopup = false,
		className,
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<
		ComboboxValueType<RkaSkpdListItem, Multiple> | null | undefined
	>(props.defaultValue);
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resRkaSkpd, isFetching } = useGetRkaSkpdList(
		{ limit: 100, ...removeEmptyKeys(params), search },
		{ enabled: !!params.jadwalId || !!params.tahun }
	);

	useEffect(() => {
		if (resRkaSkpd?.meta?.totalPages !== undefined) {
			setTotalPages(resRkaSkpd.meta.totalPages);
		}
	}, [resRkaSkpd?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({
				items: resRkaSkpd?.items || [],
				selected,
				isEqual: (a, b) => a.id === b.id
			}),
		[resRkaSkpd?.items, selected]
	);

	const handleChange = (item?: ComboboxValueType<RkaSkpdListItem, Multiple> | null | undefined) => {
		setSelected(item || null);
		onValueChange?.(item || null);
		if (Array.isArray(item)) {
			onChange?.(item?.map((v) => v.id || null) as ComboboxValueType<string, Multiple> | null);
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
		if (!resRkaSkpd?.items) return;
		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => s.id) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resRkaSkpd.items.filter((item) => value.includes(item.id));
				if (matches.length > 0) {
					setSelected(matches as ComboboxValueType<RkaSkpdListItem, Multiple>);
				}
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;

			if (currentId !== value) {
				const match = resRkaSkpd.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<RkaSkpdListItem, Multiple>);
				}
			}
		}
	}, [resRkaSkpd, value]);

	const placeholder = _placeholder || (searchInPopup ? `Cari ${label}...` : `Pilih ${label}...`);

	return (
		<Combobox<RkaSkpdListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => `${item.namaSkpd} - ${item.kodeSkpd}`}
			itemToStringValue={(item) => `${item.namaSkpd} - ${item.kodeSkpd}`}
			limit={isAsyncSearch ? undefined : 10}
			modal={true}
			onInputValueChange={isAsyncSearch ? handleInputValueChange : rest.onInputValueChange}
			onOpenChange={isAsyncSearch ? handleOpenChange : rest.onOpenChange}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={selected || null}
			virtualized={false}
		>
			{searchInPopup ? (
				<ComboboxTrigger
					className={cn(className)}
					isLoading={effectiveLoading}
					render={<Button className={cn(className)} disabled={disabled || readOnly} variant='outline' />}
				>
					{label}
				</ComboboxTrigger>
			) : (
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
			)}
			<ComboboxContent align='start' className='min-w-64'>
				{searchInPopup && (
					<ComboboxInput
						aria-invalid={invalid}
						disabled={disabled}
						id={id}
						isLoading={effectiveLoading}
						name={name}
						onBlur={onBlur}
						placeholder={placeholder}
						readOnly={readOnly}
						showClear={canClear}
						showTrigger={false}
					/>
				)}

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
					{(item: RkaSkpdListItem) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							{`${item.namaSkpd} - ${item.kodeSkpd}`}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormRkaSkpdFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<SelectRkaSkpdProps<Multiple>, 'value' | 'onChange' | 'id'> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	onClear?: () => void;
	className?: string;
	triggerClassName?: string;
};

export const FormRkaSkpdField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormRkaSkpdFieldProps<U, Multiple>
) => {
	const {
		fieldName,
		control,
		label = 'SKPD',
		description,
		disabled,
		readOnly,
		className,
		triggerClassName,
		...rest
	} = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName, exact: true });

	const id = useId();
	const isDisabled = isSubmitting || isFormLoading || disabled || disabledField || props.isLoading;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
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
			<SelectRkaSkpd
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
