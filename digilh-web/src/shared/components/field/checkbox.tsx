'use client';

import { useId } from 'react';
import {
	type Control,
	type FieldPath,
	type FieldPathValue,
	type FieldValues,
	useController
} from 'react-hook-form';

import { Checkbox } from '@/shared/components/ui/shadcn/checkbox';
import { Label } from '@/shared/components/ui/shadcn/label';
import { cn } from '@/shared/utils/css';

export type CheckboxFieldProps = {
	label: string;
	checked?: boolean;
	onCheckedChange?: (checked: boolean) => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	disabled?: boolean;
	required?: boolean;
	name?: string;
	className?: string;
};

export const CheckboxField = (props: CheckboxFieldProps) => {
	const {
		label,
		checked,
		onCheckedChange,
		description,
		errorMessage,
		invalid,
		disabled,
		name,
		required,
		className
	} = props;
	const id = useId();

	const isInvalid = invalid || !!errorMessage;

	return (
		<div className={cn('flex flex-col gap-1.5', className)}>
			<div className='flex items-center space-x-2'>
				<Checkbox
					checked={checked}
					disabled={disabled}
					id={id}
					name={name}
					onCheckedChange={onCheckedChange}
					required={required}
				/>
				<Label
					className={cn(
						'text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
						isInvalid && 'text-destructive'
					)}
					htmlFor={id}
				>
					{label}
					{required && <span className='text-destructive ml-1'>*</span>}
				</Label>
			</div>
			{description && <p className='text-muted-foreground text-[0.8rem]'>{description}</p>}
			{errorMessage && <p className='text-destructive text-[0.8rem] font-medium'>{errorMessage}</p>}
		</div>
	);
};

type FieldPathCheckbox<T extends FieldValues, U extends boolean | unknown> = {
	[K in FieldPath<T>]: FieldPathValue<T, K> extends U | undefined | null ? K : never;
}[FieldPath<T>];

export type FormCheckboxFieldProps<T extends FieldValues, C, O = T> = Omit<
	CheckboxFieldProps,
	'checked' | 'onCheckedChange'
> & { control: Control<T, C, O>; fieldName: FieldPathCheckbox<T, boolean> };

export const FormCheckboxField = <T extends FieldValues, C = unknown, O = T>(
	props: FormCheckboxFieldProps<T, C, O>
) => {
	const { control, fieldName, ...rest } = props;
	const {
		field: { value, onChange },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isLoading || props.disabled;

	const errorMessage = invalid ? error?.message : undefined;

	return (
		<CheckboxField
			name={fieldName}
			{...rest}
			checked={value}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onCheckedChange={onChange}
		/>
	);
};
