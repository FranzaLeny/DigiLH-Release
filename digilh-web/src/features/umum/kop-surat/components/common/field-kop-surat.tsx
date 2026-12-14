'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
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
import { useGetKopSuratList } from '../../hooks';
import type { GetKopSuratParams, KopSurat, KopSuratListItem } from '../../types';

export type SelectKopSuratProps = Omit<
	React.ComponentProps<typeof Combobox<KopSuratListItem, false>>,
	'value' | 'onValueChange' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (id: string | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: string | null;
	params?: GetKopSuratParams;
	onValueChange?: (value: KopSuratListItem | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
	useDefault: boolean;
};

export const SelectKopSurat = (props: SelectKopSuratProps) => {
	const {
		value,
		onChange,
		onBlur,
		onValueChange,
		params,
		disabled,
		invalid,
		placeholder: _placeholder,
		label = 'Kop Surat',
		name = 'kopSurat',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		className,
		id,
		readOnly,
		isLoading: propLoading,
		useDefault,
		...rest
	} = props;

	const [selected, setSelected] = useState<KopSuratListItem | null>();
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resKop, isFetching } = useGetKopSuratList({ limit: 500, ...params, search });

	useEffect(() => {
		if (resKop?.meta?.totalPages !== undefined) {
			setTotalPages(resKop.meta.totalPages);
		}
	}, [resKop?.meta?.totalPages]);

	useEffect(() => {
		if (!value) {
			setSelected(null);
		}
	}, [value]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({ items: resKop?.items || [], selected, isEqual: (a, b) => a.id === b.id }),
		[resKop?.items, selected]
	);

	const handleChange = useCallback(
		(kop?: KopSuratListItem | null) => {
			setSelected(kop || null);
			onValueChange?.(kop || null);
			onChange?.(kop?.id || null);
		},
		[onChange, onValueChange]
	);

	const canClear = showClear && !readOnly && !disabled;
	useEffect(() => {
		if (resKop?.items?.length && typeof selected === 'undefined') {
			if (useDefault && !value && !selected) {
				const defaultValue = resKop?.items?.find((d) => d.isDefault);
				handleChange(defaultValue);
			} else if (typeof selected === 'undefined' && value) {
				const defaultValue = resKop?.items?.find((d) => d.id === value);
				setSelected(defaultValue || null);
			}
		}
	}, [resKop, useDefault, handleChange, value, selected]);

	const placeholder = _placeholder || `Pilih ${label}...`;
	return (
		<Combobox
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
			multiple={false}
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
					{(item: KopSurat) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							<div className='flex flex-col'>
								<span className='font-medium'>{item.nama}</span>
								<span className='text-muted-foreground text-xs'>{item.topBaris1}</span>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type FormKopSuratFieldProps<U extends FieldValues> = Omit<
	SelectKopSuratProps,
	'value' | 'onChange' | 'id'
> & { control: Control<U>; fieldName: Path<U>; description?: string };

export const FormKopSuratField = <U extends FieldValues>(props: FormKopSuratFieldProps<U>) => {
	const {
		fieldName,
		control,
		label = 'Kop Surat',
		description,
		disabled,
		readOnly,
		className,
		...rest
	} = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName, exact: true });

	const id = useId();
	const isDisabled = isSubmitting || isFormLoading || disabled || disabledField || props.isLoading;
	const isInvalid = invalid || !!error?.message;

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={error?.message}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={props.required}
		>
			<SelectKopSurat
				id={id}
				name={fieldName}
				{...rest}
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
