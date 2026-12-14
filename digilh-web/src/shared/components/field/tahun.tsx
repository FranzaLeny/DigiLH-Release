'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { getTahunRange } from '@/shared/constants/tahun';
import { debounce } from '@/shared/utils/debounce';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/shadcn/select';
import { FieldWrapper } from './field-wrapper';

type SelectValueType<Value, Multiple extends boolean | undefined> = Multiple extends true
	? Value[]
	: Value;

export type SelectTahunProps<Multiple extends boolean | undefined = false> = Omit<
	React.ComponentProps<typeof Select<number, Multiple>>,
	| 'value'
	| 'defaultValue'
	| 'items'
	| 'isItemEqualToValue'
	| 'itemToStringValue'
	| 'itemToStringLabel'
	| 'children'
	| 'id'
> & {
	onChange?: (id: SelectValueType<number, Multiple> | null) => void;
	onBlur?: () => void;
	label?: string;
	value?: SelectValueType<number, Multiple> | null;
	showClear?: boolean;
	invalid?: boolean;
	items?: number[];
	placeholder?: string;
	minYear?: number;
	alignItemWithTrigger?: boolean;
	showValue?: boolean;
	id?: string;
	className?: string;
	isLoading?: boolean;
};

export const SelectTahun = <M extends boolean | undefined = false>(props: SelectTahunProps<M>) => {
	const {
		items,
		label = 'Tahun',
		invalid,
		onBlur,
		placeholder: _placeholder,
		alignItemWithTrigger,
		showValue = true,
		minYear,
		className,
		id,
		isLoading,
		...rest
	} = props;
	const listTahun = items || getTahunRange(minYear);
	const placeholder = _placeholder || `Pilih ${label}...`;
	return (
		<Select<number, M>
			disabled={rest.disabled || isLoading}
			{...rest}
			itemToStringLabel={(item) => item?.toString() ?? ''}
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
				{listTahun.map((item) => (
					<SelectItem key={item} value={item}>
						{item.toString()}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
};

type TahunFieldProps<M extends boolean | undefined = false> = Omit<
	SelectTahunProps<M>,
	'label' | 'id'
> & {
	items?: number[];
	triggerClassName?: string;
	description?: string;
	errorMessage?: string;
	label?: string;
	placeholder?: string;
	alignItemWithTrigger?: boolean;
	minYear?: number;
	className?: string;
};

export const TahunField = <M extends boolean | undefined = false>(props: TahunFieldProps<M>) => {
	const {
		label = 'Tahun',
		alignItemWithTrigger,
		triggerClassName,
		className,
		errorMessage,
		description,
		...rest
	} = props;

	const id = useId();

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={props.invalid}
			label={label}
			required={rest.required}
		>
			<SelectTahun id={id} {...rest} className={triggerClassName} />
		</FieldWrapper>
	);
};

type FormTahunFieldProps<
	U extends FieldValues,
	C,
	O = U,
	M extends boolean | undefined = false
> = Omit<TahunFieldProps<M>, 'value' | 'id'> & { control: Control<U, C, O>; fieldName: Path<U> };

export const FormTahunField = <
	U extends FieldValues,
	C = unknown,
	O = U,
	M extends boolean | undefined = false
>(
	props: FormTahunFieldProps<U, C, O, M>
) => {
	const {
		control,
		label = 'Tahun',
		fieldName,
		onValueChange,
		alignItemWithTrigger,
		...rest
	} = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName });
	const isDisabled = isSubmitting || isFormLoading || disabled || props.disabled || props.isLoading;
	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;

	const isInvalid = invalid || !!errorMessage;

	const handleChange: FormTahunFieldProps<U, C, O, M>['onValueChange'] = (val, e) => {
		onValueChange?.(val, e);
		if (val === null) {
			onChange(props.required ? 0 : null);
		} else {
			onChange(val);
		}
	};

	return (
		<TahunField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			invalid={isInvalid}
			label={label}
			onBlur={onBlur}
			onValueChange={handleChange}
			value={value === undefined ? null : value}
		/>
	);
};

type TahunSearchParamProps = {
	defaultValue?: number;
	name?: string;
	multiple?: boolean;
	required?: boolean;
	items?: number[];
	minYear?: number;
	clearParams?: string[];
	showValue?: boolean;
};

export const TahunSearchParam = (props: TahunSearchParamProps) => {
	const { defaultValue, clearParams, name = 'tahun', items, multiple, required, ...rest } = props;
	const searchParams = useSearchParams();
	const pathname = usePathname();
	const router = useRouter();

	const handleTahunChangeRaw = useCallback(
		(value: number | number[] | null) => {
			const newSearchParams = new URLSearchParams(searchParams);
			clearParams?.forEach((item) => newSearchParams.delete(item));
			newSearchParams.delete(name);

			if (Array.isArray(value)) {
				const sorted = [...value]?.sort((a, b) => a - b)?.filter((v) => typeof v === 'number');
				const isSame = sorted.length === props.items?.length;
				if (!isSame) sorted.forEach((v) => newSearchParams.append(name, v.toString()));
			} else if (value !== null) {
				const isSame = value === defaultValue;
				if (!isSame) newSearchParams.set(name, value.toString());
			}
			router.replace(`${pathname}?${newSearchParams.toString()}`);
		},
		[searchParams, clearParams, name, router, pathname, props.items?.length, defaultValue]
	);

	const handleTahunChange = useMemo(() => {
		return debounce(handleTahunChangeRaw, multiple ? 500 : 0);
	}, [handleTahunChangeRaw, multiple]);

	useEffect(() => {
		return () => {
			if (multiple) {
				handleTahunChange.cancel();
			}
		};
	}, [handleTahunChange, multiple]);

	const currValue = searchParams?.getAll(name);

	const tahunSelected = useMemo(() => {
		const val = currValue?.length
			? currValue.map((item) => Number(item))
			: typeof defaultValue === 'number'
				? [defaultValue]
				: null;

		if (multiple) return val || [];

		return val?.length === 1 ? val[0] : null;
	}, [currValue, multiple, defaultValue]);

	return (
		<SelectTahun
			alignItemWithTrigger={false}
			name='tahun'
			showValue={false}
			{...rest}
			multiple={multiple}
			onValueChange={handleTahunChange}
			required={required}
			value={tahunSelected}
		/>
	);
};
