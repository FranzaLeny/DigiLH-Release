'use client';

import { XIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import { cn } from '@/shared/utils/css';
import { InputGroup, InputGroupAddon, InputGroupInput } from '../ui/shadcn/input-group';
import { FieldWrapper } from './field-wrapper';

type TagsFieldProps = Omit<React.ComponentProps<'input'>, 'value' | 'children' | 'id'> & {
	value?: string[];
	onValueChange?: (value: string[] | null) => void;
	invalid?: boolean;
	errorMessage?: string | string[];
	label: string;
	description?: string;
	onBlur?: () => void;
	onClear?: () => void;
};

export const TagsField = ({
	value = [],
	onValueChange,
	invalid,
	errorMessage,
	label,
	description,
	className,
	disabled,
	readOnly,
	required,
	onClear,
	ref,
	name,
	...rest
}: TagsFieldProps) => {
	const [inputValue, setInputValue] = useState('');
	const id = useId();

	const tags = value || [];

	const isInvalid = invalid || !!errorMessage;

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (disabled || readOnly) return;
		if (e.key === 'Enter' || e.key === ',') {
			e.preventDefault();
			const trimmed = inputValue.trim() || null;
			if (trimmed && !tags.includes(trimmed)) {
				onValueChange?.([...tags, trimmed]);
				setInputValue('');
			}
		} else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
			e.preventDefault();
			const newValue = [...tags].filter(Boolean);
			newValue.pop();
			if (newValue.length === 0) {
				onValueChange?.(null);
			} else {
				onValueChange?.(newValue);
			}
		}
	};

	const handleRemove = (tag: string) => {
		if (disabled || readOnly) return;
		const newValue = tags.filter((v: string) => v !== tag);
		if (newValue.length === 0) {
		} else {
			onValueChange?.(newValue);
		}
	};

	return (
		<FieldWrapper
			description={description}
			errorMessage={Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={required}
		>
			<InputGroup className={cn('h-fit min-h-9', className)}>
				<InputGroupInput
					className='min-w-full'
					disabled={disabled}
					placeholder={`Masukkan ${label} ...`}
					{...rest}
					aria-invalid={isInvalid}
					aria-label={label}
					id={id}
					name={name}
					onChange={(e) => setInputValue(e.target.value)}
					onKeyDown={handleKeyDown}
					readOnly={readOnly}
					ref={ref}
					value={inputValue}
				/>
				{tags?.length > 0 && (
					<InputGroupAddon align='block-start' className='flex min-h-0 min-w-0 flex-wrap justify-start'>
						{tags.map((tag: string, i) => (
							<Badge
								className='gap-1 border pr-0.5 text-base'
								key={tag}
								variant={Array.isArray(errorMessage) && errorMessage.at(i) ? 'destructive' : 'default'}
							>
								{tag}
								<Button
									className='size-4 hover:bg-transparent'
									disabled={disabled || readOnly}
									onClick={() => handleRemove(tag)}
									size='icon'
									type='button'
									variant='ghost'
								>
									<XIcon className='size-3' />
								</Button>
							</Badge>
						))}
					</InputGroupAddon>
				)}
			</InputGroup>
		</FieldWrapper>
	);
};

type FormTagsFieldProps<U extends FieldValues, C, O = U> = Omit<
	TagsFieldProps,
	'value' | 'onBlur' | 'invalid' | 'errorMessage' | 'ref'
> & { control: Control<U, C, O>; fieldName: Path<U> };

export const FormTagsField = <U extends FieldValues, C = unknown, O = U>(
	props: FormTagsFieldProps<U, C, O>
) => {
	const { control, fieldName, onValueChange, onClear, ...rest } = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { invalid, error },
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

	const handleChange = (value: string[] | null) => {
		onValueChange?.(value);
		const val = value === null ? (props.required ? [] : null) : value;
		onChange(val);
	};
	const handleClear = () => {
		onClear?.();
		onChange(props.required ? [] : null);
	};
	return (
		<TagsField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onBlur={onBlur}
			onClear={handleClear}
			onValueChange={handleChange}
			ref={ref}
			value={value}
		/>
	);
};
