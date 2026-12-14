'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import { useEffect, useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { useGetSuratKlasifikasiList } from '@/features/umum/klasifikasi-surat/hooks';
import type {
	GetSuratKlasifikasiParams,
	SuratKlasifikasiListItem
} from '@/features/umum/klasifikasi-surat/types';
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
import { STATUS } from '@/shared/constants/status';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectKlasifikasiProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<SuratKlasifikasiListItem, Multiple>>,
	'value' | 'onValueChange' | 'items' | 'virtualized' | 'children' | 'id' | 'defaultInputValue'
	// | 'defaultValue'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onValueChange?: (item?: ComboboxValueType<SuratKlasifikasiListItem, Multiple> | null) => void;
	defaultValue?: ComboboxValueType<SuratKlasifikasiListItem, Multiple> | null;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetSuratKlasifikasiParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

const getInputValue = (item: SuratKlasifikasiListItem | null) => {
	if (!item) return '';
	return `${item.kode ?? ''} ${item.nama ?? ''}`.trim();
};

export const SelectKlasifikasi = <Multiple extends boolean | undefined>(
	props: SelectKlasifikasiProps<Multiple>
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
		label = 'Klasifikasi Surat',
		name = 'suratKlasifikasiId',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		searchInPopup = false,
		className,
		id,
		defaultValue,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<
		SuratKlasifikasiListItem,
		Multiple
	> | null>(defaultValue || null);
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			delay: 500,
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resKlasifikasi, isFetching } = useGetSuratKlasifikasiList({
		limit: search ? 100 : 50,
		status: search ? undefined : STATUS.ACTIVE,
		...params,
		search
	});

	useEffect(() => {
		if (resKlasifikasi?.meta?.totalPages !== undefined) {
			setTotalPages(resKlasifikasi.meta.totalPages);
		}
	}, [resKlasifikasi?.meta?.totalPages]);

	useEffect(() => {
		if (!value || (Array.isArray(value) && value.length === 0)) {
			setSelected(null);
		}
	}, [value]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({
				items: resKlasifikasi?.items || [],
				selected,
				isEqual: (a, b) => a.id === b.id
			}),
		[resKlasifikasi?.items, selected]
	);

	const handleChange = (
		item?: ComboboxValueType<SuratKlasifikasiListItem, Multiple> | null | undefined
	) => {
		setSelected(item || null);
		if (Array.isArray(item)) {
			onValueChange?.(item);
			onChange?.(item?.map((v) => v.id) as ComboboxValueType<string, Multiple> | null);
		} else {
			onValueChange?.(item || null);
			onChange?.((item?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	const placeholder = _placeholder || (searchInPopup ? `Cari ${label}...` : `Pilih ${label}...`);

	return (
		<Combobox<SuratKlasifikasiListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={getInputValue}
			itemToStringValue={getInputValue}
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
					onBlur={onBlur}
					placeholder={placeholder}
					readOnly={readOnly}
					showClear={canClear}
				/>
			)}
			<ComboboxContent align='start' aria-busy={effectiveLoading || undefined} className='min-w-64'>
				<div className='max-h-[min(var(--available-height),22.5rem)] scroll-pt-1 scroll-pb-1 overflow-y-auto overscroll-contain py-1'>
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
						{(item: SuratKlasifikasiListItem) => (
							<ComboboxItem
								className='text-sm'
								disabled={item.status !== STATUS.ACTIVE}
								key={item.id || item.kode}
								unselectable='on'
								value={item}
							>
								{item.kode?.trim()} {item.nama?.trim()}
							</ComboboxItem>
						)}
					</ComboboxList>
				</div>
			</ComboboxContent>
		</Combobox>
	);
};

export type KlasifikasiFieldProps<Multiple extends boolean | undefined = false> = Omit<
	SelectKlasifikasiProps<Multiple>,
	'value' | 'onChange'
> & {
	label?: string;
	description?: string;
	required?: boolean;
	value?: ComboboxValueType<string, Multiple> | null;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onClear?: () => void;
	errorMessage?: string;
	triggerClassName?: string;
};

export const KlasifikasiField = <Multiple extends boolean | undefined = false>(
	props: KlasifikasiFieldProps<Multiple>
) => {
	const {
		name,
		label = 'Klasifikasi Surat',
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
			<SelectKlasifikasi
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

export type FormKlasifikasiFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<KlasifikasiFieldProps<Multiple>, 'value' | 'onChange' | 'onBlur' | 'invalid' | 'id'> & {
	control: Control<U>;
	fieldName: Path<U>;
};

export const FormKlasifikasiField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormKlasifikasiFieldProps<U, Multiple>
) => {
	const { fieldName, control, label = 'Klasifikasi Surat', description, disabled, ...rest } = props;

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
		<KlasifikasiField<Multiple>
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			invalid={isInvalid}
			label={label}
			onBlur={onBlur}
			onChange={onChange}
			required={props.required}
			value={value}
		/>
	);
};
