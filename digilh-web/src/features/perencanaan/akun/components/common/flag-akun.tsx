'use client';

import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import {
	Combobox,
	ComboboxChip,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxItem,
	ComboboxList,
	ComboboxValue
} from '@/shared/components/ui/shadcn/combobox';
import { InputGroup } from '@/shared/components/ui/shadcn/input-group';

export type ComboboxOption = { label: string; name: string };

export type FlagAkunProps = {
	label: string;
	options: readonly ComboboxOption[];
	description?: string;
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	placeholder?: string;
	className?: string;
	isLoading?: boolean;
};

export const FormFlagAkun = (props: FlagAkunProps) => {
	const {
		label,
		options,
		description,
		disabled,
		readOnly,
		required,
		placeholder,
		className,
		isLoading
	} = props;

	const formContext = useFormContext();

	const watch = formContext?.watch;
	const setValue = formContext?.setValue;
	const errors = formContext?.formState?.errors;

	const values = watch ? watch() : {};
	const selectedOptions = options.filter((opt) => !!values[opt.name]);

	const handleValueChange = (selected: ComboboxOption[]) => {
		if (disabled || readOnly || isLoading || !setValue) return;
		for (const opt of options) {
			const isSelected = selected.some((s) => s.name === opt.name);
			setValue(opt.name, isSelected ? 1 : 0, { shouldDirty: true, shouldValidate: true });
		}
	};

	const errorFlag = useMemo(() => {
		if (!errors) {
			return;
		}
		const error = Object.entries(errors)
			.map(([key, value]) => {
				const isKey = options.find((v) => v.name === key);

				if (isKey) {
					return { message: value?.message, label: isKey?.label };
				}
			})
			?.filter((v) => v?.message);
		return error?.length ? error?.map((v) => `${v?.label} ${v?.message}`) : undefined;
	}, [errors, options]);

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorFlag}
			isInvalid={!!errorFlag?.length}
			label={label}
			required={required}
		>
			<Combobox<ComboboxOption, true>
				autoHighlight
				disabled={disabled}
				items={options}
				itemToStringLabel={(item) => item.label}
				itemToStringValue={(item) => item.label}
				modal
				multiple
				onValueChange={handleValueChange}
				readOnly={readOnly}
				value={selectedOptions}
			>
				<ComboboxPrimitive.InputGroup className='min-h-fit px-1' render={<InputGroup />}>
					<ComboboxPrimitive.Chips className='flex w-full flex-wrap items-center gap-0.5 p-1'>
						<ComboboxValue>
							{(items: ComboboxOption[]) => (
								<>
									{items.map((item) => (
										<ComboboxChip className='max-w-1/5 min-w-fit flex-1 justify-between' key={item.name}>
											{item.label}
										</ComboboxChip>
									))}
									<ComboboxPrimitive.Input
										className='h-full min-w-12 flex-1 rounded-md border-0 bg-transparent pl-2 text-base text-gray-900 outline-none'
										placeholder={placeholder}
									/>
								</>
							)}
						</ComboboxValue>
					</ComboboxPrimitive.Chips>
				</ComboboxPrimitive.InputGroup>

				<ComboboxContent align='center' className='min-w-64'>
					<ComboboxEmpty>Tidak ada pilihan.</ComboboxEmpty>
					<ComboboxList>
						{(item) => (
							<ComboboxItem key={item.name} value={item}>
								{item.label}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
		</FieldWrapper>
	);
};
