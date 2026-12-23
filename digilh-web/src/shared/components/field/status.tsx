'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { STATUS_LABEL } from '@/shared/constants/status';
import { debounce } from '@/shared/utils/debounce';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/shadcn/select';
import { FieldWrapper } from './field-wrapper';

type SelectValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectStatusProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Select<number, Multiple>>,
	| 'value'
	| 'defaultValue'
	| 'items'
	| 'name'
	| 'isItemEqualToValue'
	| 'itemToStringValue'
	| 'itemToStringLabel'
	| 'label'
	| 'children'
	| 'id'
> & {
	onChange?: (id: SelectValueType<number, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: SelectValueType<number, Multiple> | null;
	showClear?: boolean;
	invalid?: boolean;
	items: number[];
	placeholder?: string;
	alignItemWithTrigger?: boolean;
	showValue?: boolean;
	id?: string;
	isLoading?: boolean;
	className?: string;
};

export const SelectStatus = <M extends boolean | undefined = false>(
	props: SelectStatusProps<M>
) => {
	const {
		items,
		name = 'status',
		label = 'Status',
		invalid,
		onBlur,
		placeholder: _placeholder,
		alignItemWithTrigger,
		showValue = true,
		id,
		isLoading,
		className,
		...rest
	} = props;
	const placeholder = _placeholder || `Pilih ${label}...`;
	return (
		<Select<number, M>
			autoComplete='on'
			disabled={rest.disabled || isLoading}
			name={name}
			{...rest}
			itemToStringLabel={(item) => STATUS_LABEL[item] ?? ''}
		>
			<SelectTrigger
				aria-invalid={invalid}
				className={className}
				id={id}
				isLoading={isLoading}
				onBlur={onBlur}
			>
				{showValue ? (
					<SelectValue aria-invalid={invalid} onBlur={onBlur} placeholder={placeholder} />
				) : (
					label
				)}
			</SelectTrigger>
			<SelectContent alignItemWithTrigger={alignItemWithTrigger} className='max-h-64'>
				{!rest.required && <SelectItem value={null}>-</SelectItem>}
				{items.map((item) => (
					<SelectItem key={item} value={item}>
						{STATUS_LABEL[item]}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
};

type FormStatusFieldProps<
	U extends FieldValues,
	C,
	O = U,
	M extends boolean | undefined = false
> = Omit<
	SelectStatusProps<M>,
	| 'value'
	| 'defaultValue'
	| 'onValueChange'
	| 'items'
	| 'name'
	| 'isItemEqualToValue'
	| 'itemToStringValue'
	| 'itemToStringLabel'
	| 'id'
> & {
	control: Control<U, C, O>;
	fieldName: Path<U>;
	items: number[];
	description?: string;
	errorMessage?: string;
	label?: string;
	placeholder?: string;
	alignItemWithTrigger?: boolean;
	className?: string;
};

export const FormStatusField = <
	U extends FieldValues,
	C = unknown,
	O = U,
	M extends boolean | undefined = false
>(
	props: FormStatusFieldProps<U, C, O, M>
) => {
	const { control, fieldName, label = 'Status', items, className, ...rest } = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName });
	const id = useId();
	const isDisabled = isSubmitting || isFormLoading || disabled || props.disabled || props.isLoading;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;

	const isInvalid = invalid || !!errorMessage;

	return (
		<FieldWrapper
			className={className}
			description={rest.description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={rest.required}
		>
			<SelectStatus
				id={id}
				name={fieldName}
				{...rest}
				autoComplete={fieldName}
				disabled={isDisabled}
				inputRef={ref}
				invalid={isInvalid}
				items={items}
				label={label}
				onBlur={onBlur}
				onValueChange={onChange}
				value={value === undefined ? null : value}
			/>
		</FieldWrapper>
	);
};

type StatusSearchParamProps = {
	name?: string;
	multiple?: boolean;
	required?: boolean;
	items: number[];
	clearParams?: string[];
	defaultValue?: number;
};

export const StatusSearchParam = (props: StatusSearchParamProps) => {
	const { defaultValue, clearParams, name = 'status', multiple, required, ...rest } = props;
	const searchParams = useSearchParams();
	const pathname = usePathname();
	const router = useRouter();

	const handleStatusChangeRaw = useCallback(
		(value: number | number[] | null) => {
			const newSearchParams = new URLSearchParams(searchParams);
			clearParams?.forEach((item) => newSearchParams.delete(item));
			newSearchParams.delete(name);
			if (Array.isArray(value)) {
				const sorted = [...value]?.sort((a, b) => a - b)?.filter((v) => typeof v === 'number');
				const isSame = sorted.length === props.items?.length;
				if (!isSame) {
					sorted.forEach((v) => newSearchParams.append(name, v.toString()));
				}
			} else if (value !== null) {
				const isSame = value === defaultValue;
				if (!isSame) newSearchParams.set(name, value.toString());
			}
			router.replace(`${pathname}?${newSearchParams.toString()}`);
		},
		[searchParams, clearParams, name, router, pathname, props.items?.length, defaultValue]
	);

	const handleStatusChange = useMemo(
		() => debounce(handleStatusChangeRaw, multiple ? 500 : 0),
		[handleStatusChangeRaw, multiple]
	);

	useEffect(() => {
		return () => {
			if (multiple) {
				handleStatusChange.cancel();
			}
		};
	}, [handleStatusChange, multiple]);

	const currValue = searchParams?.getAll(name);

	const statusSelected = useMemo(() => {
		const val = currValue?.length
			? currValue.map((item) => Number(item))
			: typeof defaultValue === 'number'
				? [defaultValue]
				: null;

		if (multiple) return val || [];

		return val?.length === 1 ? val[0] : null;
	}, [currValue, multiple, defaultValue]);

	return (
		<SelectStatus
			alignItemWithTrigger={false}
			showValue={false}
			{...rest}
			multiple={multiple}
			onValueChange={handleStatusChange}
			required={required}
			value={statusSelected}
		/>
	);
};
