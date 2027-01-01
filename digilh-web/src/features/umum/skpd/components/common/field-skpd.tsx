'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import { Button } from '@/shared/components/ui/button';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger
} from '@/shared/components/ui/combobox';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';
import { debounce } from '@/shared/utils/debounce';
import { toTitleCase } from '@/shared/utils/text';
import { useGetSkpdList } from '../../hooks';
import type { GetSkpdParams, SkpdListItem } from '../../types';
import { SkpdJenisBadge } from './skpd-jenis-badge';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectSkpdProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<SkpdListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'filter'
> & {
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: GetSkpdParams;
	onValueChange?: (value: ComboboxValueType<SkpdListItem, Multiple> | null) => void;
	onSkpdParentChange?: (skpd?: ComboboxValueType<SkpdListItem['skpd'], Multiple> | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	items?: number[];
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
	filter?: (value: SkpdListItem) => boolean;
	disabledItem?: (value: SkpdListItem) => boolean;
};

export const SelectSkpd = <Multiple extends boolean | undefined = false>(
	props: SelectSkpdProps<Multiple>
) => {
	const {
		value,
		onChange,
		onBlur,
		onSkpdParentChange,
		onValueChange,
		params,
		filter,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Skpd',
		name = 'skpd',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		searchInPopup = false,
		className,
		id,
		isLoading: propLoading,
		disabledItem,
		inputRef,
		...rest
	} = props;

	const [selected, setSelected] = useState<ComboboxValueType<SkpdListItem, Multiple> | null>();
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resSkpd, isFetching } = useGetSkpdList({ limit: 500, ...params, search });

	useEffect(() => {
		if (resSkpd?.meta?.totalPages !== undefined) {
			setTotalPages(resSkpd.meta.totalPages);
		}
	}, [resSkpd?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(() => {
		let rawItems = resSkpd?.items || [];
		if (typeof filter === 'function') {
			rawItems = rawItems.filter(filter);
		}
		const items = mergeSelectedItems({ items: rawItems, selected, isEqual: (a, b) => a.id === b.id });

		return items;
	}, [resSkpd?.items, selected, filter]);

	const handleChange = (skpd?: ComboboxValueType<SkpdListItem, Multiple> | null | undefined) => {
		setSelected(skpd || null);
		onValueChange?.(skpd || null);
		if (Array.isArray(skpd)) {
			const parentSkpd = skpd?.map((v) => v?.skpd)?.filter((v) => !!v) as ComboboxValueType<
				SkpdListItem['skpd'],
				Multiple
			>;

			onSkpdParentChange?.(parentSkpd || null);
			onChange?.(skpd?.map((v) => v.id || null) as ComboboxValueType<string, Multiple> | null);
		} else {
			onSkpdParentChange?.((skpd?.skpd as ComboboxValueType<SkpdListItem['skpd'], Multiple>) || null);
			onChange?.((skpd?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		if (!value || (Array.isArray(value) && value.length === 0)) {
			if (selected) setSelected(null);
			return;
		}
		if (!resSkpd?.items) return;
		if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => s.id) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resSkpd.items.filter((item) => value.includes(item.id));
				if (matches.length > 0) {
					setSelected(matches as ComboboxValueType<SkpdListItem, Multiple>);
				}
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;

			if (currentId !== value) {
				const match = resSkpd.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<SkpdListItem, Multiple>);
				}
			}
		}
	}, [resSkpd, value]);

	const placeholder = _placeholder || (searchInPopup ? `Cari ${label}...` : `Pilih ${label}...`);

	return (
		<Combobox<SkpdListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => toTitleCase(item.nama)}
			itemToStringValue={(item) => toTitleCase(item.nama)}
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
					render={<Button disabled={disabled || readOnly} variant='outline' />}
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
					ref={inputRef}
					showClear={canClear}
				/>
			)}
			<ComboboxContent
				align='start'
				className='w-max max-w-[min(42rem,var(--available-width))] min-w-[max(16rem,var(--anchor-width))]'
			>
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
					{(item: SkpdListItem) => (
						<ComboboxItem
							className='flex items-center justify-between gap-2 text-sm'
							disabled={disabledItem?.(item)}
							key={item.id}
							unselectable='on'
							value={item}
						>
							<span className='min-w-0 flex-1 leading-snug whitespace-normal'>
								{toTitleCase(item.nama)}
							</span>
							<SkpdJenisBadge isSkpd={item.isSkpd} isSubUnit={item.isSubUnit} />
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormSkpdFieldProps<U extends FieldValues, Multiple extends boolean | undefined = false> = Omit<
	SelectSkpdProps<Multiple>,
	'value' | 'onChange' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	onClear?: () => void;
	className?: string;
	triggerClassName?: string;
};

export const FormSkpdField = <U extends FieldValues, Multiple extends boolean | undefined = false>(
	props: FormSkpdFieldProps<U, Multiple>
) => {
	const {
		fieldName,
		control,
		label = 'Skpd',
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
				? error?.map((i) => i.message)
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
			<SelectSkpd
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

type SkpdSearchParamProps<Multiple extends boolean | undefined = false> = {
	params?: GetSkpdParams;
	defaultValue?: string | string[] | null;
	name?: string;
	triggerProps?: Omit<React.ComponentProps<typeof Button>, 'children'>;
	multiple?: Multiple;
	required?: boolean;
	clearParams?: string[];
};

export const SkpdSearchParam = <Multiple extends boolean | undefined = false>(
	props: SkpdSearchParamProps<Multiple>
) => {
	const {
		params,
		defaultValue,
		name = 'skpdId',
		triggerProps: _,
		multiple,
		required,
		clearParams
	} = props;
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();

	const currValue = searchParams?.getAll(name);

	const handleSkpdChangeRaw = useCallback(
		(value: string | string[] | null) => {
			const newSearchParams = new URLSearchParams(searchParams);
			clearParams?.forEach((item) => newSearchParams.delete(item));
			newSearchParams.delete(name);
			if (Array.isArray(value)) {
				const sorted = [...value]?.sort((a, b) => a.localeCompare(b))?.filter((v) => !!v);

				sorted.forEach((v) => newSearchParams.append(name, v));
			} else if (value) {
				const isSame = value === defaultValue;
				if (!isSame) newSearchParams.set(name, value.toString());
			}
			router.replace(`${pathname}?${newSearchParams.toString()}`);
		},
		[searchParams, clearParams, name, router, pathname, defaultValue]
	);

	const handleSkpdChange = useMemo(
		() => debounce(handleSkpdChangeRaw, multiple ? 500 : 0),
		[handleSkpdChangeRaw, multiple]
	);

	useEffect(() => {
		return () => {
			if (multiple) {
				handleSkpdChange.cancel();
			}
		};
	}, [handleSkpdChange, multiple]);
	const skpdSelected = useMemo(() => {
		const val = currValue?.length
			? currValue.filter((v) => !!v)
			: typeof defaultValue === 'string'
				? [defaultValue]
				: defaultValue && typeof defaultValue === 'object'
					? [...defaultValue].filter((v) => !!v)
					: null;

		if (multiple) return (val || []) as ComboboxValueType<string, Multiple>;

		return val?.length === 1 ? (val[0] as ComboboxValueType<string, Multiple>) : null;
	}, [currValue, multiple, defaultValue]);

	return (
		<SelectSkpd
			multiple={multiple}
			onChange={handleSkpdChange}
			params={params}
			required={required}
			searchInPopup
			value={skpdSelected}
		/>
	);
};
