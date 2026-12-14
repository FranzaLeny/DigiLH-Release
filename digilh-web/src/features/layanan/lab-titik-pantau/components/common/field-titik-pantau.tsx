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
import { useGetLabTitikPantauList } from '../../hooks';
import type { GetLabTitikPantauListParams, LabTitikPantauListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectTitikPantauProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<LabTitikPantauListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'children' | 'id' | 'filter'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onValueChange?: (titikPantau?: ComboboxValueType<LabTitikPantauListItem, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string | React.ReactNode;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetLabTitikPantauListParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	variant?: React.ComponentProps<typeof Button>['variant'];
	filter?: (data: LabTitikPantauListItem) => boolean;
	isLoading?: boolean;
};

export const SelectTitikPantau = <Multiple extends boolean | undefined = false>(
	props: SelectTitikPantauProps<Multiple>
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
		variant = 'outline',
		placeholder: _placeholder,
		label = 'Titik Pantau',
		name: _name = 'titikPantau',
		showClear = true,
		emptyMessage = 'Tidak ada data titik pantau',
		searchInPopup = false,
		className,
		id,
		filter = () => true,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<
		LabTitikPantauListItem,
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

	const { data: resTitikPantau, isFetching } = useGetLabTitikPantauList({
		limit: 100,
		...params,
		search
	});

	useEffect(() => {
		if (resTitikPantau?.meta?.totalPages !== undefined) {
			setTotalPages(resTitikPantau.meta.totalPages);
		}
	}, [resTitikPantau?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const handleChange = (
		titik?: ComboboxValueType<LabTitikPantauListItem, Multiple> | null | undefined
	) => {
		setSelected(titik || null);
		if (Array.isArray(titik)) {
			onValueChange?.(titik);
			onChange?.(titik?.map((v) => v.id) as ComboboxValueType<string, Multiple> | null);
		} else {
			onValueChange?.(titik || null);
			onChange?.((titik?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!resTitikPantau?.items || !value) {
			if (!value) setSelected(null);
			return;
		}
		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => s.id) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resTitikPantau.items.filter((item) => value.includes(item.id));
				setSelected(matches as ComboboxValueType<LabTitikPantauListItem, Multiple>);
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;

			if (currentId !== value) {
				const match = resTitikPantau.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<LabTitikPantauListItem, Multiple>);
				}
			}
		}
	}, [resTitikPantau, value]);

	const stringLabel = typeof label === 'string' ? label : '';
	const placeholder =
		_placeholder || (searchInPopup ? `Cari ${stringLabel}...` : `Pilih ${stringLabel}...`);

	const sortedData = useMemo(() => {
		if (!resTitikPantau?.items) return [];
		return resTitikPantau.items.toSorted((a, b) => a.nama.localeCompare(b.nama)).filter(filter);
	}, [resTitikPantau?.items, filter]);

	const mergedItems = useMemo(
		() => mergeSelectedItems({ items: sortedData, selected, isEqual: (a, b) => a.id === b.id }),
		[sortedData, selected]
	);

	return (
		<Combobox<LabTitikPantauListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => item.nama}
			itemToStringValue={(item) => item.nama}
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
					render={<Button disabled={disabled || readOnly} variant={variant} />}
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
					{(item: LabTitikPantauListItem) => (
						<ComboboxItem key={item.id} unselectable='on' value={item}>
							<div className='leading-snug'>
								<div className='font-medium'>{item.nama}</div>
								{!!item.alamat && <div className='text-muted-foreground text-xs'>{item.alamat}</div>}
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type TitikPantauFieldProps<Multiple extends boolean | undefined = false> = Omit<
	SelectTitikPantauProps<Multiple>,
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
	inputRef?: React.Ref<HTMLInputElement>;
};

export const TitikPantauField = <Multiple extends boolean | undefined = false>(
	props: TitikPantauFieldProps<Multiple>
) => {
	const {
		name,
		label = 'Titik Pantau',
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
			<SelectTitikPantau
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

export type FormTitikPantauFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<
	TitikPantauFieldProps<Multiple>,
	'value' | 'onChange' | 'onBlur' | 'invalid' | 'inputRef' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	onValueChange?: (titikPantau?: ComboboxValueType<LabTitikPantauListItem, Multiple> | null) => void;
};

export const FormTitikPantauField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormTitikPantauFieldProps<U, Multiple>
) => {
	const { fieldName, control, label = 'Titik Pantau', description, disabled, ...rest } = props;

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
		<TitikPantauField<Multiple>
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
			required={props.required}
			value={value}
		/>
	);
};
