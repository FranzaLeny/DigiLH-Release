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
import { formatNip } from '@/shared/utils/nip';
import { useGetPegawaiList } from '../../hooks';
import type { GetPegawaiParams, PegawaiListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectPegawaiProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<PegawaiListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'children' | 'id' | 'filter'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onValueChange?: (pegawai?: ComboboxValueType<PegawaiListItem, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string | React.ReactNode;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetPegawaiParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	variant?: React.ComponentProps<typeof Button>['variant'];
	filter?: (data: PegawaiListItem) => boolean;
	isLoading?: boolean;
};

export const SelectPegawai = <Multiple extends boolean | undefined = false>(
	props: SelectPegawaiProps<Multiple>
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
		label = 'Pegawai',
		name = 'pegawai',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		searchInPopup = false,
		className,
		id,
		filter = () => true,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<PegawaiListItem, Multiple> | null>();
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resPegawai, isFetching } = useGetPegawaiList({ limit: 500, ...params, search });

	useEffect(() => {
		if (resPegawai?.meta?.totalPages !== undefined) {
			setTotalPages(resPegawai.meta.totalPages);
		}
	}, [resPegawai?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const handleChange = (
		pegawai?: ComboboxValueType<PegawaiListItem, Multiple> | null | undefined
	) => {
		setSelected(pegawai || null);
		if (Array.isArray(pegawai)) {
			onValueChange?.(pegawai);
			onChange?.(pegawai?.map((v) => v.id) as ComboboxValueType<string, Multiple> | null);
		} else {
			onValueChange?.(pegawai || null);
			onChange?.((pegawai?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!resPegawai?.items || !value) {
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
				const matches = resPegawai.items.filter((item) => value.includes(item.id));
				setSelected(matches as ComboboxValueType<PegawaiListItem, Multiple>);
				onValueChange?.(matches as ComboboxValueType<PegawaiListItem, Multiple>);
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;

			if (currentId !== value) {
				const match = resPegawai.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<PegawaiListItem, Multiple>);
					onValueChange?.(match as ComboboxValueType<PegawaiListItem, Multiple>);
				}
			}
		}
	}, [resPegawai, value]);
	const stringLabel = typeof label === 'string' ? label : '';
	const placeholder =
		_placeholder || (searchInPopup ? `Cari ${stringLabel}...` : `Pilih ${stringLabel}...`);
	const sortedData = useMemo(() => {
		if (!resPegawai?.items) return [];
		if (params?.sort?.length) {
			return resPegawai.items.filter(filter);
		}
		if (params?.isTtd) {
			return resPegawai.items
				.toSorted((a, b) => {
					const eselonDiff = (a.eselon ?? 999) - (b.eselon ?? 999);
					if (eselonDiff !== 0) return eselonDiff;

					const nipA = a.nip ?? '';
					const nipB = b.nip ?? '';

					return nipA.localeCompare(nipB);
				})
				.filter(filter);
		}

		return resPegawai.items.toSorted((a, b) => a.nama.localeCompare(b.nama)).filter(filter);
	}, [resPegawai?.items, params, filter]);

	const mergedItems = useMemo(
		() => mergeSelectedItems({ items: sortedData, selected, isEqual: (a, b) => a.id === b.id }),
		[sortedData, selected]
	);

	return (
		<Combobox<PegawaiListItem, Multiple>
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
					{(item: PegawaiListItem) => (
						<ComboboxItem key={item.id} unselectable='on' value={item}>
							<div className='leading-snug'>
								<div>{item.nama}</div>
								{!!item.nip && <div>{formatNip(item.nip, 'NIP')}</div>}
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type PegawaiFieldProps<Multiple extends boolean | undefined = false> = Omit<
	SelectPegawaiProps<Multiple>,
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

export const PegawaiField = <Multiple extends boolean | undefined = false>(
	props: PegawaiFieldProps<Multiple>
) => {
	const {
		name,
		label = 'Pegawai',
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
			<SelectPegawai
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

export type FormPegawaiFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<
	PegawaiFieldProps<Multiple>,
	'value' | 'onChange' | 'onBlur' | 'invalid' | 'inputRef' | 'id'
> & { control: Control<U>; fieldName: Path<U> };

export const FormPegawaiField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormPegawaiFieldProps<U, Multiple>
) => {
	const { fieldName, control, label = 'Pegawai', description, disabled, ...rest } = props;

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
		<PegawaiField<Multiple>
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
