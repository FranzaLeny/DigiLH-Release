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
import { usePangkatGolongan } from '../../hooks';
import type { GetPangkatGolonganParams, PangkatGolonganListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectPangkatProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<PangkatGolonganListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (kode: ComboboxValueType<string, Multiple> | null) => void;
	onValueChange?: (pangkat: ComboboxValueType<PangkatGolonganListItem, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetPangkatGolonganParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectPangkat = <Multiple extends boolean | undefined>(
	props: SelectPangkatProps<Multiple>
) => {
	const {
		value,
		onChange,
		onValueChange,
		onBlur,
		params,
		disabled,
		invalid,
		placeholder: _placeholder,
		label = 'Pangkat',
		name = 'pangkat',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		searchInPopup = false,
		className,
		id,
		readOnly,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<
		PangkatGolonganListItem,
		Multiple
	> | null>();
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data, meta, isFetching, displayPangkat } = usePangkatGolongan({ ...params, search });

	useEffect(() => {
		if (meta?.totalPages !== undefined) {
			setTotalPages(meta.totalPages);
		}
	}, [meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() => mergeSelectedItems({ items: data, selected, isEqual: (a, b) => a.kode === b.kode }),
		[data, selected]
	);

	const handleChange = (
		pangkat?: ComboboxValueType<PangkatGolonganListItem, Multiple> | null | undefined
	) => {
		setSelected(pangkat || null);
		if (Array.isArray(pangkat)) {
			onValueChange?.(pangkat);
			onChange?.(pangkat?.map((v) => v.kode) as ComboboxValueType<string, Multiple> | null);
		} else {
			onValueChange?.(pangkat || null);
			onChange?.((pangkat?.kode || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!value || (Array.isArray(value) && value.length === 0)) {
			if (selected) setSelected(null);
			return;
		}
		if (!data) return;
		if (Array.isArray(value)) {
			const currentCodes = Array.isArray(selected) ? selected.map((s) => s.kode) : [];
			const isChanged =
				value.length !== currentCodes.length || !value.every((kode) => currentCodes.includes(kode));

			if (isChanged) {
				const matches = data.filter((item) => value.includes(item.kode));
				if (matches.length > 0) {
					setSelected(matches as ComboboxValueType<PangkatGolonganListItem, Multiple>);
				}
			}
		} else {
			const currentCode = selected && !Array.isArray(selected) ? selected.kode : null;

			if (currentCode !== value) {
				const match = data.find((item) => item.kode === value);
				if (match) {
					setSelected(match as ComboboxValueType<PangkatGolonganListItem, Multiple>);
				}
			}
		}
	}, [data, value]);

	const placeholder = _placeholder || (searchInPopup ? `Cari ${label}...` : `Pilih ${label}...`);

	return (
		<Combobox<PangkatGolonganListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.kode === val.kode}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={displayPangkat}
			itemToStringValue={displayPangkat}
			limit={isAsyncSearch ? undefined : 30}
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
					{(item: PangkatGolonganListItem) => (
						<ComboboxItem className='text-sm' key={item.kode} unselectable='on' value={item}>
							{displayPangkat(item)}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type PangkatFieldProps<Multiple extends boolean | undefined = false> = Omit<
	SelectPangkatProps<Multiple>,
	'value' | 'onChange' | 'id'
> & {
	label?: string;
	description?: string;
	required?: boolean;
	value?: ComboboxValueType<string, Multiple> | null;
	onChange?: (kode: ComboboxValueType<string, Multiple> | null) => void;
	onClear?: () => void;
	errorMessage?: string;
	triggerClassName?: string;
};

export const PangkatField = <Multiple extends boolean | undefined = false>(
	props: PangkatFieldProps<Multiple>
) => {
	const {
		name,
		label = 'Pangkat',
		description,
		disabled,
		readOnly,
		required,
		invalid,
		errorMessage,
		triggerClassName,
		className,
		...rest
	} = props;

	const id = useId();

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
			<SelectPangkat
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

export type FormPangkatFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<PangkatFieldProps<Multiple>, 'value' | 'onChange' | 'onBlur' | 'invalid' | 'id'> & {
	control: Control<U>;
	fieldName: Path<U>;
};

export const FormPangkatField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormPangkatFieldProps<U, Multiple>
) => {
	const { fieldName, control, label = 'Pangkat', description, disabled, readOnly, ...rest } = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName, exact: true });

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
		<PangkatField<Multiple>
			name={fieldName}
			{...rest}
			description={description}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			invalid={isInvalid}
			label={label}
			onBlur={onBlur}
			onChange={onChange}
			readOnly={readOnly}
			required={props.required}
			value={value}
		/>
	);
};
