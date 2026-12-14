'use client';

import { XIcon } from 'lucide-react';
import { useId, useRef } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { cn } from '@/shared/utils/css';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '../ui/shadcn/input-group';
import { FieldWrapper } from './field-wrapper';

export type FileFieldProps = Omit<
	React.ComponentProps<'input'>,
	'onChange' | 'type' | 'children'
> & {
	label: string;
	value?: string | undefined;
	onChange?: (value: File | File[] | undefined | null) => void;
	onClear?: () => void;
	description?: string;
	errorMessage?: string;
	invalid?: boolean;
	isClearable?: boolean;
	emptyValue?: null | File[] | File;
};

export const FileField = (props: FileFieldProps) => {
	const {
		label,
		value,
		onChange,
		onClear,
		description,
		errorMessage,
		invalid,
		isClearable = true,
		disabled,
		readOnly,
		required,
		emptyValue = null,
		className,
		multiple,
		accept,
		...rest
	} = props;
	const reactiveId = useId();
	const id = rest.id || reactiveId;
	const fileInputRef = useRef<HTMLInputElement>(null);
	const handleClear = () => {
		if (readOnly || disabled) return;
		onClear?.();
		onChange?.(emptyValue);
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (readOnly || disabled) return;
		const { files } = e.currentTarget;
		if (!files) {
			onChange?.(emptyValue);
		} else {
			if (multiple) {
				const values = Array.from(files);
				onChange?.(values);
			} else {
				onChange?.(Array.from(files)[0] || null);
			}
		}
		e.currentTarget.value = '';
	};

	const canClear = isClearable && !disabled && !readOnly;

	const fileClickHandler = () => {
		if (disabled || readOnly) return;
		fileInputRef.current?.click();
	};

	const isInvalid = invalid || !!errorMessage;

	return (
		<FieldWrapper
			description={description}
			errorMessage={errorMessage}
			id={id}
			isInvalid={isInvalid}
			label={label}
			required={required}
		>
			<InputGroup className={className}>
				<input
					accept={accept}
					className='hidden'
					multiple={multiple}
					onChange={handleChange}
					ref={fileInputRef}
					type='file'
				/>
				<InputGroupInput
					disabled={disabled}
					id={id}
					{...rest}
					aria-invalid={isInvalid}
					aria-label={label}
					className={cn(className, 'truncate text-start')}
					onChange={() => {}}
					onClick={fileClickHandler}
					readOnly
					value={value || ''}
				/>
				<InputGroupAddon align='inline-start'>
					<InputGroupButton
						aria-label='clear'
						className='ml-auto rounded-full'
						disabled={disabled || readOnly}
						onClick={fileClickHandler}
						size='sm'
						tabIndex={-1}
						type='button'
						variant='ghost'
					>
						Pilih File
					</InputGroupButton>
				</InputGroupAddon>
				{canClear && value && (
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
			</InputGroup>
		</FieldWrapper>
	);
};

type FileKeys<T> = {
	[K in keyof T]: T[K] extends File | File[] | undefined | null ? K : never;
}[keyof T];

export type FormFileFieldProps<U extends FieldValues, C, O = U> = Omit<
	FileFieldProps,
	'value' | 'onChange'
> & {
	control: Control<U, C, O>;
	fieldName: FileKeys<U> & Path<U>;
	maxFile?: number;
	maxFileSize?: number;
};

export const FormFileField = <U extends FieldValues, C = unknown, O = U>(
	props: FormFileFieldProps<U, C, O>
) => {
	const { control, fieldName, maxFile, multiple, maxFileSize, ...rest } = props;
	const {
		field: { value, onChange, onBlur, ref, disabled },
		fieldState: { error, invalid },
		formState: { isSubmitting, isLoading }
	} = useController({ control, name: fieldName });

	const isDisabled = isSubmitting || isLoading || disabled || props.disabled;

	const val = value as unknown;

	const valueFile =
		typeof val === 'string'
			? (val as string).split('/').pop() || val
			: Array.isArray(val)
				? val?.map((file: File) => file.name).join(', ')
				: (val as File)?.name;

	const handleFile = (files: File[] | File | undefined | null) => {
		if (files) {
			if (multiple) {
				const oldFiles = value ? (Array.isArray(value) ? [...value] : [value]) : [];
				const fileNames = oldFiles.map((file) => file?.name + file?.size + file?.lastModified);
				(Array.isArray(files) ? files : [files]).forEach((file) => {
					const name = file?.name + file?.size + file?.lastModified;
					const isFileSizeValid = file.size <= (maxFileSize || 10485760);
					if (fileNames.includes(name) || !isFileSizeValid) {
						return;
					}
					fileNames.push(name);
					oldFiles.push(file);
				});
				if (maxFile) {
					oldFiles.splice(maxFile);
				}
				onChange?.(oldFiles);
			} else {
				onChange?.(files);
			}
		} else {
			onChange?.(files);
		}
	};

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;

	return (
		<FileField
			name={fieldName}
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			multiple={multiple}
			onBlur={onBlur}
			onChange={handleFile}
			ref={ref}
			value={valueFile}
		/>
	);
};
