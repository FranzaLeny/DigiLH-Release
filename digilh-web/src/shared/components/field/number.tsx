'use client';

import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import { ChevronDownIcon, ChevronUpIcon, InfoIcon, XIcon } from 'lucide-react';
import { useId } from 'react';
import {
	type Control,
	type FieldPath,
	type FieldPathValue,
	type FieldValues,
	useController
} from 'react-hook-form';

import { cn } from '@/shared/utils/css';
import { Field, FieldLabel, FieldSet } from '../ui/shadcn/field';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '../ui/shadcn/input-group';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/shadcn/popover';

export type NumberFieldProps = Omit<
	NumberFieldPrimitive.Root.Props,
	'children' | 'label' | 'className' | 'id' | 'onValueChange'
> & {
	className?: string;
	inputClassName?: NumberFieldPrimitive.Input.Props['className'];
	label: string;
	value?: number | null | undefined;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	isClearable?: boolean;
	placeholder?: string;
	onValueChange?: (value: number | null) => void;
	onChange?: NumberFieldPrimitive.Root.Props['onValueChange'];
	onClear?: () => void;
	autoComplete?: string;
};

const CursorGrowIcon = (props: React.ComponentProps<'svg'>) => {
	return (
		<svg
			aria-labelledby='cursor-grow'
			fill='black'
			height='14'
			stroke='white'
			viewBox='0 0 24 14'
			width='26'
			xmlns='http://www.w3.org/2000/svg'
			{...props}
		>
			<title>Cursor Grow Icon</title>
			<path d='M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z' />
		</svg>
	);
};

export const NumberField = (props: NumberFieldProps) => {
	const {
		label,
		value,
		onChange: onValueChangeProps,
		onValueChange,
		description,
		errorMessage,
		invalid,
		isClearable = true,
		disabled,
		readOnly,
		required,
		name,
		className,
		placeholder,
		inputClassName,
		autoComplete = 'on',
		onClear,
		...rest
	} = props;
	const reactId = useId();

	const canClear = isClearable && !disabled && !readOnly && typeof value === 'number';

	const handleChange: NumberFieldPrimitive.Root.Props['onValueChange'] = (value, e) => {
		if (disabled || readOnly) return;
		onValueChangeProps?.(value, e);
		onValueChange?.(value);
	};

	const handleClear = () => {
		if (!canClear) return;
		onClear?.();
		onValueChange?.(null);
	};

	const isInvalid = invalid || !!errorMessage;
	const placeholderText = placeholder || `Masukkan ${label} ...`;
	return (
		<FieldSet className={cn('min-w-full', className)}>
			<NumberFieldPrimitive.Root
				id={reactId}
				locale={'id'}
				{...rest}
				data-invalid={isInvalid}
				disabled={disabled}
				onValueChange={handleChange}
				readOnly={readOnly}
				render={<Field />}
				required={required}
				value={typeof value === 'number' ? value : null}
			>
				<NumberFieldPrimitive.ScrubArea className='flex' render={<div />}>
					<FieldLabel
						className={cn(required && "after:text-destructive after:-ms-1.5 after:content-['*']")}
						htmlFor={reactId}
					>
						{label}
					</FieldLabel>
					<NumberFieldPrimitive.ScrubAreaCursor className='drop-shadow-[0_1px_1px_#0008] filter'>
						<CursorGrowIcon />
					</NumberFieldPrimitive.ScrubAreaCursor>
					{(isInvalid || description) && (
						<Popover>
							<PopoverTrigger
								render={
									<InputGroupButton
										aria-label='type-toggle'
										className='ml-auto size-5 rounded-full'
										size='icon-xs'
										tabIndex={-1}
										variant='ghost'
									/>
								}
							>
								<InfoIcon className='group-data-[invalid=true]/field:text-destructive/70' />
							</PopoverTrigger>
							<PopoverContent
								className={cn(
									'max-w-44 px-3 py-2',
									isInvalid && 'border-destructive/50 bg-destructive/5 border'
								)}
								side='left'
							>
								{description && <p className='text-xs'>{description}</p>}
								{isInvalid && <p className='text-xs'>{errorMessage}</p>}
							</PopoverContent>
						</Popover>
					)}
				</NumberFieldPrimitive.ScrubArea>
				<NumberFieldPrimitive.Group render={<InputGroup />}>
					<NumberFieldPrimitive.Input
						aria-invalid={isInvalid}
						autoComplete={autoComplete}
						className={cn(
							'flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent',
							inputClassName
						)}
						data-slot='input-group-control'
						name={name}
						placeholder={placeholderText}
						render={<InputGroupInput />}
					/>

					<NumberFieldPrimitive.Decrement
						className="text-muted-foreground order-first flex h-full items-center justify-center text-sm select-none group-data-[disabled=true]/input-group:opacity-50 [&>svg:not([class*='size-'])]:size-4"
						render={<InputGroupButton />}
					>
						<ChevronDownIcon />
					</NumberFieldPrimitive.Decrement>

					{canClear && (
						<InputGroupAddon align='inline-end'>
							<InputGroupButton
								aria-label='clear'
								className='ml-auto size-5 rounded-full'
								onClick={handleClear}
								size='icon-xs'
								tabIndex={-1}
								variant='ghost'
							>
								<XIcon />
							</InputGroupButton>
						</InputGroupAddon>
					)}
					<NumberFieldPrimitive.Increment
						className="text-muted-foreground order-last flex h-full items-center justify-center text-sm select-none group-data-[disabled=true]/input-group:opacity-50 [&>svg:not([class*='size-'])]:size-4"
						render={<InputGroupButton />}
					>
						<ChevronUpIcon />
					</NumberFieldPrimitive.Increment>
				</NumberFieldPrimitive.Group>
			</NumberFieldPrimitive.Root>
		</FieldSet>
	);
};
export type FieldPathNumber<T extends FieldValues> = {
	[K in FieldPath<T>]: FieldPathValue<T, K> extends number | null | undefined ? K : never;
}[FieldPath<T>];

export type FormNumberFieldProps<U extends FieldValues, C, O = U> = Omit<
	NumberFieldProps,
	'value'
> & { control: Control<U, C, O>; fieldName: FieldPathNumber<U> };

export const FormNumberField = <U extends FieldValues, C = unknown, O = U>(
	props: FormNumberFieldProps<U, C, O>
) => {
	const { control, fieldName, onValueChange, onClear, ...rest } = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isLoading || disabled || props.disabled;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;

	const handleChange = (value: number | null) => {
		onValueChange?.(value);
		const val = value === null ? (props.required ? 0 : null) : value;
		onChange(val);
	};
	const handleClear = () => {
		onClear?.();
		onChange(props.required ? 0 : null);
	};
	return (
		<NumberField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			invalid={invalid}
			onBlur={onBlur}
			onClear={handleClear}
			onValueChange={handleChange}
			value={value}
		/>
	);
};
