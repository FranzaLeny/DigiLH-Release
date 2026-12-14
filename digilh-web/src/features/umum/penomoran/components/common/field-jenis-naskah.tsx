'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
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
import { STATUS } from '@/shared/constants/status';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';
import { useGetJenisNaskahList } from '../../hooks';
import type { GetJenisNaskahParams, JenisNaskahListItem } from '../../types';

export const formatJenisNaskahLabel = (
	item?: Pick<JenisNaskahListItem, 'nama' | 'kode'> | null
) => {
	if (!item) return '';
	return item.kode ? `${item.nama} (${item.kode})` : item.nama;
};

export type SelectJenisNaskahProps = {
	id?: string;
	onBlur?: () => void;
	onValueChange?: (value: JenisNaskahListItem | null, event?: unknown) => void;
	value?: string | null;
	disabled?: boolean;
	readOnly?: boolean;
	label?: string;
	name?: string;
	params?: GetJenisNaskahParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	required?: boolean;
	inputRef?: React.Ref<HTMLInputElement>;
	defaultValue?: JenisNaskahListItem | string | null;
	onChange?: (id: string | null) => void;
	isLoading?: boolean;
};

export const SelectJenisNaskah = (props: SelectJenisNaskahProps) => {
	const {
		value,
		onBlur,
		params,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Jenis Naskah',
		name = 'jenisNaskahId',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		searchInPopup = false,
		className,
		onValueChange,
		onChange,
		defaultValue,
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<JenisNaskahListItem | null>(
		typeof defaultValue === 'object' && defaultValue ? defaultValue : null
	);
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{ totalPages, resetKey: JSON.stringify(params ?? null) }
	);

	const { data: resJenisNaskah, isFetching } = useGetJenisNaskahList({
		limit: 100,
		status: STATUS.ACTIVE,
		...params,
		search
	});

	useEffect(() => {
		if (resJenisNaskah?.meta?.totalPages !== undefined) {
			setTotalPages(resJenisNaskah.meta.totalPages);
		}
	}, [resJenisNaskah?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({
				items: resJenisNaskah?.items || [],
				selected,
				isEqual: (a, b) => a.id === b.id
			}),
		[resJenisNaskah?.items, selected]
	);

	const placeholder = _placeholder || (searchInPopup ? `Cari ${label}...` : `Pilih ${label}...`);
	const canClear = showClear && !!value && !readOnly && !disabled;

	const handleChange = (jenisNaskah?: JenisNaskahListItem | null) => {
		setSelected(jenisNaskah || null);
		onValueChange?.(jenisNaskah || null);
		onChange?.(jenisNaskah?.id || null);
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected>
	useEffect(() => {
		if (!value) {
			if (selected) setSelected(null);
			return;
		}
		if (!resJenisNaskah?.items) return;

		if (selected?.id !== value) {
			const match = resJenisNaskah.items.find((item) => item.id === value);
			if (match) setSelected(match);
		}
	}, [resJenisNaskah, value]);

	return (
		<Combobox<JenisNaskahListItem, false>
			autoHighlight
			openOnInputClick
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={formatJenisNaskahLabel}
			itemToStringValue={formatJenisNaskahLabel}
			limit={isAsyncSearch ? undefined : 20}
			modal={true}
			onInputValueChange={isAsyncSearch ? handleInputValueChange : undefined}
			onOpenChange={isAsyncSearch ? handleOpenChange : undefined}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={selected}
			virtualized={false}
		>
			{searchInPopup ? (
				<ComboboxTrigger
					className={cn(className)}
					isLoading={effectiveLoading}
					render={<Button disabled={disabled || readOnly} variant='outline' />}
				>
					{selected ? formatJenisNaskahLabel(selected) : label}
				</ComboboxTrigger>
			) : (
				<ComboboxInput
					aria-invalid={invalid}
					className={cn('grow', className)}
					disabled={disabled}
					id={id}
					isLoading={effectiveLoading}
					name={name}
					onBlur={onBlur}
					placeholder={placeholder}
					readOnly={readOnly}
					showClear={canClear}
				></ComboboxInput>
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
					{(item: JenisNaskahListItem) => (
						<ComboboxItem
							disabled={item.status !== undefined && item.status !== STATUS.ACTIVE}
							key={item.id}
							value={item}
						>
							{formatJenisNaskahLabel(item)}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type JenisNaskahFieldProps = SelectJenisNaskahProps & {
	label?: string;
	description?: string;
	required?: boolean;
	errorMessage?: string;
	triggerClassName?: string;
};

export const JenisNaskahField = (props: JenisNaskahFieldProps) => {
	const {
		name,
		label = 'Jenis Naskah',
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
			<SelectJenisNaskah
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

export type FormJenisNaskahFieldProps<U extends FieldValues> = Omit<
	JenisNaskahFieldProps,
	'value' | 'onChange' | 'onBlur' | 'invalid' | 'id'
> & { control: Control<U>; fieldName: Path<U> };

export const FormJenisNaskahField = <U extends FieldValues>(
	props: FormJenisNaskahFieldProps<U>
) => {
	const { fieldName, control, label = 'Jenis Naskah', description, disabled, ...rest } = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading, defaultValues }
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
		<JenisNaskahField
			defaultValue={rest.defaultValue ?? defaultValues?.[fieldName as string]}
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

export const JenisNaskahSearchParam = (props: {
	params?: GetJenisNaskahParams;
	defaultValue?: string | null;
	name?: string;
	clearParams?: string[];
	label?: string;
}) => {
	const { params, defaultValue, name = 'jenisNaskahId', clearParams = ['page'] } = props;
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
		<SelectJenisNaskah
			label='Jenis Naskah'
			{...props}
			onChange={handleChange}
			params={params}
			searchInPopup
			value={currValue}
		/>
	);
};
