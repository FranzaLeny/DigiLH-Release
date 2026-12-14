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
import { useGetLabParameterList } from '../../hooks';
import type { GetLabParameterParams, LabParameterListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectParameterProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<LabParameterListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'children' | 'id' | 'filter'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onValueChange?: (parameter?: ComboboxValueType<LabParameterListItem, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string | React.ReactNode;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetLabParameterParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	variant?: React.ComponentProps<typeof Button>['variant'];
	filter?: (data: LabParameterListItem) => boolean;
	isLoading?: boolean;
};

export const SelectParameter = <Multiple extends boolean | undefined = false>(
	props: SelectParameterProps<Multiple>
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
		label = 'Parameter Pengujian',
		name: _name = 'parameter',
		showClear = true,
		emptyMessage = 'Tidak ada parameter',
		searchInPopup = false,
		className,
		id,
		filter = () => true,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<
		LabParameterListItem,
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

	const { data: resParameter, isFetching } = useGetLabParameterList({
		limit: 100,
		...params,
		search
	});

	useEffect(() => {
		if (resParameter?.meta?.totalPages !== undefined) {
			setTotalPages(resParameter.meta.totalPages);
		}
	}, [resParameter?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const handleChange = (
		param?: ComboboxValueType<LabParameterListItem, Multiple> | null | undefined
	) => {
		setSelected(param || null);
		if (Array.isArray(param)) {
			onValueChange?.(param);
			onChange?.(param?.map((v) => v.id) as ComboboxValueType<string, Multiple> | null);
		} else {
			onValueChange?.(param || null);
			onChange?.((param?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!resParameter?.items || !value) {
			if (!value && selected) {
				setSelected(null);
			}
			return;
		}
		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => s.id) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resParameter.items.filter((item) => value.includes(item.id));
				setSelected(matches as ComboboxValueType<LabParameterListItem, Multiple>);
				onValueChange?.(matches as ComboboxValueType<LabParameterListItem, Multiple>);
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;

			if (currentId !== value) {
				const match = resParameter.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<LabParameterListItem, Multiple>);
					onValueChange?.(match as ComboboxValueType<LabParameterListItem, Multiple>);
				}
			}
		}
	}, [resParameter, value]);

	const stringLabel = typeof label === 'string' ? label : '';
	const placeholder =
		_placeholder || (searchInPopup ? `Cari ${stringLabel}...` : `Pilih ${stringLabel}...`);

	const sortedData = useMemo(() => {
		if (!resParameter?.items) return [];
		return resParameter.items
			.toSorted((a, b) => a.namaParameter.localeCompare(b.namaParameter))
			.filter(filter);
	}, [resParameter?.items, filter]);

	const mergedItems = useMemo(
		() => mergeSelectedItems({ items: sortedData, selected, isEqual: (a, b) => a.id === b.id }),
		[sortedData, selected]
	);

	return (
		<Combobox<LabParameterListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => `${item.namaParameter} (${item.satuan})`}
			itemToStringValue={(item) => item.namaParameter}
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
					{(item: LabParameterListItem) => (
						<ComboboxItem key={item.id} unselectable='on' value={item}>
							<div className='leading-snug'>
								<div className='font-medium'>{item.namaParameter}</div>
								<div className='text-muted-foreground flex items-center gap-2 text-xs'>
									<span>{item.kelompok}</span>
									<span>•</span>
									<span className='font-mono'>{item.satuan}</span>
								</div>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type ParameterFieldProps<Multiple extends boolean | undefined = false> = Omit<
	SelectParameterProps<Multiple>,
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

export const ParameterField = <Multiple extends boolean | undefined = false>(
	props: ParameterFieldProps<Multiple>
) => {
	const {
		name,
		label = 'Parameter Pengujian',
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
			<SelectParameter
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

export type FormParameterFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<
	ParameterFieldProps<Multiple>,
	'value' | 'onChange' | 'onBlur' | 'invalid' | 'inputRef' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	onValueChange?: (parameter?: ComboboxValueType<LabParameterListItem, Multiple> | null) => void;
};

export const FormParameterField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormParameterFieldProps<U, Multiple>
) => {
	const {
		fieldName,
		control,
		label = 'Parameter Pengujian',
		description,
		disabled,
		...rest
	} = props;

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
		<ParameterField<Multiple>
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
