'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { useGetPenomoranList } from '@/features/umum/penomoran/hooks';
import type { GetPenomoranParams, PenomoranListItem } from '@/features/umum/penomoran/types';
import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxChipsInput,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
	ComboboxValue,
	useComboboxAnchor
} from '@/shared/components/ui/shadcn/combobox';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export const formatPenomoranLabel = (item?: PenomoranListItem | null) => {
	if (!item) return '';
	// return item.jenisNaskah?.nama ? `${item.nama} (${item.jenisNaskah.nama})` : item.nama;
	return item.nama;
};

export type SelectPenomoranProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<PenomoranListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onValueChange?: (item?: ComboboxValueType<PenomoranListItem, Multiple> | null) => void;
	defaultValue?: ComboboxValueType<PenomoranListItem, Multiple> | null;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetPenomoranParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectPenomoran = <Multiple extends boolean | undefined>(
	props: SelectPenomoranProps<Multiple>
) => {
	const {
		value,
		onChange,
		onValueChange,
		defaultValue,
		onBlur,
		params,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Penomoran',
		name = 'penomoran',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		searchInPopup = false,
		className,
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<PenomoranListItem, Multiple> | null>(
		defaultValue || null
	);
	const [totalPages, setTotalPages] = useState<number>();
	const anchor = useComboboxAnchor();
	const isMultiple = Boolean(rest.multiple);

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resPenomoran, isFetching } = useGetPenomoranList({ limit: 500, ...params, search });

	useEffect(() => {
		if (resPenomoran?.meta?.totalPages !== undefined) {
			setTotalPages(resPenomoran.meta.totalPages);
		}
	}, [resPenomoran?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({
				items: resPenomoran?.items || [],
				selected,
				isEqual: (a, b) => a.id === b.id
			}),
		[resPenomoran?.items, selected]
	);

	const handleChange = (
		item?: ComboboxValueType<PenomoranListItem, Multiple> | null | undefined
	) => {
		setSelected(item || null);
		if (Array.isArray(item)) {
			onValueChange?.(item);
			onChange?.(item?.map((v) => v.id || null) as ComboboxValueType<string, Multiple> | null);
		} else {
			onValueChange?.(item || null);
			onChange?.((item?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!value || (Array.isArray(value) && value.length === 0)) {
			if (selected) setSelected(null);
			return;
		}
		if (!resPenomoran?.items) return;
		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => s.id) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resPenomoran.items.filter((item) => value.includes(item.id));
				if (matches.length > 0) {
					setSelected(matches as ComboboxValueType<PenomoranListItem, Multiple>);
				}
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;

			if (currentId !== value) {
				const match = resPenomoran.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<PenomoranListItem, Multiple>);
				}
			}
		}
	}, [resPenomoran, value]);

	const placeholder = _placeholder || (searchInPopup ? `Cari ${label}...` : `Pilih ${label}...`);
	const comboboxValue = (
		isMultiple ? (Array.isArray(selected) ? selected : []) : selected || null
	) as ComboboxValueType<PenomoranListItem, Multiple> | null;

	return (
		<Combobox<PenomoranListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={formatPenomoranLabel}
			itemToStringValue={(item) => `${item.id}`}
			limit={isAsyncSearch ? undefined : 10}
			modal={true}
			onInputValueChange={isAsyncSearch ? handleInputValueChange : rest.onInputValueChange}
			onOpenChange={isAsyncSearch ? handleOpenChange : rest.onOpenChange}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={comboboxValue}
			virtualized={false}
		>
			{searchInPopup ? (
				<ComboboxTrigger
					className={cn(className)}
					isLoading={effectiveLoading}
					render={<Button disabled={disabled || readOnly} variant='outline' />}
				>
					{isMultiple && Array.isArray(selected) && selected.length > 0
						? `${label} (${selected.length})`
						: label}
				</ComboboxTrigger>
			) : isMultiple ? (
				<ComboboxChips className={cn(className)} ref={anchor}>
					<ComboboxValue>
						{(values: PenomoranListItem[]) => (
							<>
								{values.map((item) => (
									<ComboboxChip key={item.id} showRemove={!disabled && !readOnly}>
										{formatPenomoranLabel(item)}
									</ComboboxChip>
								))}
								<ComboboxChipsInput
									aria-invalid={invalid}
									disabled={disabled}
									id={id}
									onBlur={onBlur}
									placeholder={values.length > 0 ? '' : placeholder}
									readOnly={readOnly}
								/>
							</>
						)}
					</ComboboxValue>
				</ComboboxChips>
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
			<ComboboxContent
				align='start'
				anchor={isMultiple && !searchInPopup ? anchor : undefined}
				className='min-w-64'
			>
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
					{(item: PenomoranListItem) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							{formatPenomoranLabel(item)}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type PenomoranFieldProps<Multiple extends boolean | undefined = false> = Omit<
	SelectPenomoranProps<Multiple>,
	'value' | 'onChange'
> & {
	id?: string;
	label?: string;
	description?: string;
	required?: boolean;
	value?: ComboboxValueType<string, Multiple> | null;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onClear?: () => void;
	errorMessage?: string;
	triggerClassName?: string;
};

export const PenomoranField = <Multiple extends boolean | undefined = false>(
	props: PenomoranFieldProps<Multiple>
) => {
	const {
		name,
		label = 'Penomoran',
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
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={required}
		>
			<SelectPenomoran<Multiple>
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

export type FormPenomoranFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<PenomoranFieldProps<Multiple>, 'value' | 'onChange' | 'onBlur' | 'invalid' | 'id'> & {
	control: Control<U>;
	fieldName: Path<U>;
};

export const FormPenomoranField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormPenomoranFieldProps<U, Multiple>
) => {
	const { fieldName, control, label = 'Penomoran', description, disabled, ...rest } = props;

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
		<PenomoranField<Multiple>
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

export const PenomoranSearchParam = (props: {
	params?: GetPenomoranParams;
	defaultValue?: string | null;
	name?: string;
	clearParams?: string[];
}) => {
	const { params, defaultValue, name = 'penomoranId', clearParams = ['page'] } = props;
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();

	const currValue = searchParams?.get(name) || defaultValue || null;

	const handleChange = useCallback(
		(value: string | null) => {
			const next = new URLSearchParams(searchParams);
			clearParams.forEach((item) => next.delete(item));
			next.delete(name);
			if (value && value !== defaultValue) {
				next.set(name, value);
			}
			router.replace(`${pathname}?${next.toString()}`);
		},
		[searchParams, clearParams, name, defaultValue, router, pathname]
	);

	return (
		<SelectPenomoran<false>
			label='Penomoran'
			onChange={handleChange}
			params={params}
			searchInPopup
			value={currValue}
		/>
	);
};
