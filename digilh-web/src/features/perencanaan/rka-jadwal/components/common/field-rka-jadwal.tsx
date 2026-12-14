'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import {
	type ReadonlyURLSearchParams,
	usePathname,
	useRouter,
	useSearchParams
} from 'next/navigation';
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
import { StatusBadge } from '@/shared/components/ui/status';
import { STATUS } from '@/shared/constants/status';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';
import { debounce } from '@/shared/utils/debounce';
import { removeEmptyKeys } from '@/shared/utils/object';
import { useGetRkaJadwalList } from '../../hooks';
import type { GetRkaJadwalParams, RkaJadwalListItem } from '../../types';

type ComboboxValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectRkaJadwalProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Combobox<RkaJadwalListItem, Multiple>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	onChange?: (id: ComboboxValueType<string, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	defaultValue?: Multiple extends true ? ['active'] | string[] | null : 'active' | string | null;
	value?: ComboboxValueType<string, Multiple> | null;
	params?: Nullable<GetRkaJadwalParams>;
	onValueChange?: (value: ComboboxValueType<RkaJadwalListItem, Multiple> | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	searchInPopup?: boolean;
	searchParamsKeys?: (keyof GetRkaJadwalParams)[];
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectRkaJadwal = <Multiple extends boolean | undefined = false>(
	props: SelectRkaJadwalProps<Multiple>
) => {
	const {
		value,
		onChange,
		onBlur,
		onValueChange,
		params: paramsProps,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Jadwal',
		name = 'rkaJadwal',
		showClear = true,
		emptyMessage = 'Tidak ada data',
		className,
		searchInPopup = false,
		id,
		defaultValue,
		searchParamsKeys,
		isLoading: propLoading,
		...rest
	} = props;
	const enabled = !disabled && !readOnly;
	const [params, setParams] = useState(paramsProps);
	const searchParams = useSearchParams();
	const [selected, setSelected] = useState<ComboboxValueType<RkaJadwalListItem, Multiple> | null>();
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resData, isFetching } = useGetRkaJadwalList(
		{ limit: 1000, ...removeEmptyKeys(params), search },
		{ enabled }
	);

	useEffect(() => {
		if (resData?.meta?.totalPages !== undefined) {
			setTotalPages(resData.meta.totalPages);
		}
	}, [resData?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const mergedItems = useMemo(
		() =>
			mergeSelectedItems({ items: resData?.items || [], selected, isEqual: (a, b) => a.id === b.id }),
		[resData?.items, selected]
	);
	const getUrlSearchParams = useCallback(
		(searchParams: ReadonlyURLSearchParams, searchParamsKeys?: (keyof GetRkaJadwalParams)[]) => {
			if (searchParamsKeys?.length) {
				return searchParamsKeys.reduce(
					(prev, key) => {
						const value = searchParams.get(key);
						if (value) {
							prev[key as keyof GetRkaJadwalParams] = value;
						}
						return prev;
					},
					{} as Record<keyof GetRkaJadwalParams, string | undefined>
				);
			}
		},
		[]
	);

	useEffect(() => {
		const urlSearchParams = getUrlSearchParams(searchParams, searchParamsKeys);
		setParams((prev) => {
			return { ...prev, ...paramsProps, ...urlSearchParams };
		});
	}, [getUrlSearchParams, searchParams, searchParamsKeys, paramsProps]);

	const handleChange = (
		item?: ComboboxValueType<RkaJadwalListItem, Multiple> | null | undefined
	) => {
		setSelected(item || null);
		onValueChange?.(item || null);
		if (Array.isArray(item)) {
			onChange?.(item?.map((v) => v.id) as ComboboxValueType<string, Multiple> | null);
		} else {
			onChange?.((item?.id || null) as ComboboxValueType<string, Multiple> | null);
		}
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: <selected is not needed>
	useEffect(() => {
		const isValueActive =
			defaultValue === 'active' || (Array.isArray(defaultValue) && defaultValue.includes('active'));

		const hasValue = Boolean(value && (!Array.isArray(value) || value.length > 0));

		if (!hasValue && !isValueActive) {
			setSelected(null);
			return;
		}

		if (!resData?.items) return;

		if (isValueActive && !hasValue) {
			const activeMatch = resData.items.find((item) => item.status === STATUS.ACTIVE);
			if (activeMatch) {
				const isMultiple = rest.multiple;
				setSelected(
					(isMultiple ? [activeMatch] : activeMatch) as ComboboxValueType<RkaJadwalListItem, Multiple>
				);
			} else {
				setSelected(null);
			}
		} else if (Array.isArray(value)) {
			const currentIds = Array.isArray(selected) ? selected.map((s) => s.id) : [];
			const isChanged =
				value.length !== currentIds.length || !value.every((id) => currentIds.includes(id));

			if (isChanged) {
				const matches = resData.items.filter((item) => value.includes(item.id));
				if (matches.length > 0) {
					setSelected(matches as ComboboxValueType<RkaJadwalListItem, Multiple>);
				}
			}
		} else {
			const currentId = selected && !Array.isArray(selected) ? selected.id : null;
			if (currentId !== value) {
				const match = resData.items.find((item) => item.id === value);
				if (match) {
					setSelected(match as ComboboxValueType<RkaJadwalListItem, Multiple>);
				}
			}
		}
	}, [resData, value, rest.multiple]);

	const placeholder = _placeholder || `Pilih ${label}...`;

	return (
		<Combobox<RkaJadwalListItem, Multiple>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) => item.namaSubTahap}
			itemToStringValue={(item) => item.id}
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
					<div className='p-1'>
						<ComboboxInput
							disabled={disabled}
							id={id}
							isLoading={effectiveLoading}
							placeholder='Cari jadwal...'
							readOnly={readOnly}
							showClear={canClear}
							showTrigger={false}
						/>
					</div>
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
					{(item: RkaJadwalListItem) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							<div className='flex w-full items-center justify-between gap-4'>
								<div>
									<div>
										{item.namaSubTahap}
										{item.status !== undefined && (
											<StatusBadge className='shrink-0 scale-90' status={item.status} />
										)}
									</div>
									{item.namaTahap && <div className='text-muted-foreground text-xs'>{item.namaTahap}</div>}
								</div>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormRkaJadwalFieldProps<
	U extends FieldValues,
	Multiple extends boolean | undefined = false
> = Omit<SelectRkaJadwalProps<Multiple>, 'value' | 'onChange' | 'id'> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	triggerClassName?: string;
};

export const FormRkaJadwalField = <
	U extends FieldValues,
	Multiple extends boolean | undefined = false
>(
	props: FormRkaJadwalFieldProps<U, Multiple>
) => {
	const {
		fieldName,
		control,
		label = 'Jadwal',
		description,
		disabled,
		readOnly,
		triggerClassName,
		className,
		...rest
	} = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({
		control: control as Control<FieldValues>,
		name: fieldName as Path<FieldValues>
	});

	const id = useId();
	const isDisabled = isSubmitting || isFormLoading || disabled || disabledField || props.isLoading;
	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error.map((i) => i.message).join(', ')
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
			<SelectRkaJadwal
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

type RkaJadwalSearchParamProps<Multiple extends boolean | undefined = false> = Omit<
	SelectRkaJadwalProps<Multiple>,
	'value' | 'onChange' | 'id'
> & {
	defaultValue?: Multiple extends true ? ['active'] | string[] | null : 'active' | string | null;
	clearParams?: string[];
};

export const RkaJadwalSearchParam = <Multiple extends boolean | undefined = false>(
	props: RkaJadwalSearchParamProps<Multiple>
) => {
	const {
		params,
		defaultValue,
		name = 'jadwalId',
		multiple,
		required,
		clearParams = ['page'],
		onValueChange,
		...otherProps
	} = props;
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();

	const currValue = searchParams?.getAll(name);

	const jadwalSelected = useMemo(() => {
		const val = currValue?.length ? currValue : null;

		if (multiple) return (val || []) as ComboboxValueType<string, Multiple> | null;

		return (val?.length === 1 ? val[0] : null) as ComboboxValueType<string, Multiple> | null;
	}, [currValue, multiple]);

	const handleJadwalChangeRaw = useCallback(
		(jadwal: ComboboxValueType<RkaJadwalListItem, Multiple> | null) => {
			onValueChange?.(jadwal);
			const newSearchParams = new URLSearchParams(searchParams);
			clearParams?.forEach((item) => newSearchParams.delete(item));

			if (Array.isArray(jadwal)) {
				const value = jadwal.map((item) => item.id);
				newSearchParams.delete(name);
				const sorted = [...value]?.sort((a, b) => a.localeCompare(b))?.filter((v) => !!v);
				const defaultArr: string[] = Array.isArray(defaultValue) ? defaultValue : [];

				const isDefaultActive = defaultArr?.length === 1 && defaultArr.at(0) === 'active';
				const isDefaultByStatus =
					isDefaultActive && sorted.length === 1 && jadwal.at(0)?.status === STATUS.ACTIVE;
				const isSame =
					sorted.length === defaultArr.length && sorted.every((v, i) => v === defaultArr[i]);

				if (!isSame && !isDefaultByStatus) {
					sorted.forEach((v) => newSearchParams.append(name, v));
				}
			} else if (jadwal !== null) {
				const value = jadwal?.id;
				newSearchParams.set(name, value);
			} else {
				newSearchParams.delete(name);
			}
			router.replace(`${pathname}?${newSearchParams.toString()}`);
		},
		[searchParams, clearParams, name, router, pathname, defaultValue, onValueChange]
	);

	const handleJadwalChange = useMemo(
		() => debounce(handleJadwalChangeRaw, multiple ? 500 : 0),
		[handleJadwalChangeRaw, multiple]
	);

	useEffect(() => {
		return () => {
			if (multiple) {
				handleJadwalChange.cancel();
			}
		};
	}, [handleJadwalChange, multiple]);

	return (
		<SelectRkaJadwal
			searchInPopup
			{...otherProps}
			multiple={multiple}
			onValueChange={handleJadwalChange}
			params={params}
			required={required}
			value={jadwalSelected}
		/>
	);
};
