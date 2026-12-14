import type React from 'react';
import { useId } from 'react';

import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from '@/components/ui/shadcn/combobox';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/shadcn/field';

export interface SelectOption<T = string | number> {
	value: T;
	label: string;
	disabled?: boolean;
}

export interface SelectFieldProps<T = string | number> {
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
	value: T | null;
	onValueChange: (value: T | null) => void;
	options: SelectOption<T>[];
	placeholder?: string;
	disabled?: boolean;
	emptyText?: string;
	className?: string;
}

export const SelectField = <T extends string | number>({
	label,
	description,
	error,
	value,
	onValueChange,
	options,
	placeholder = 'Pilih item...',
	disabled = false,
	emptyText = 'Tidak ada data ditemukan.',
	className
}: SelectFieldProps<T>) => {
	const id = useId();

	return (
		<Field data-invalid={!!error} className={className}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Combobox value={value} items={options} onValueChange={onValueChange}>
				<ComboboxInput id={id} showTrigger={false} disabled={disabled} placeholder={placeholder} />
				<ComboboxContent align='start' className='min-w-64'>
					<ComboboxEmpty>{emptyText}</ComboboxEmpty>
					<ComboboxList>
						{(item: SelectOption<T>) => (
							<ComboboxItem key={String(item.value)} value={item.value} disabled={item.disabled}>
								{item.label}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
			{description && <FieldDescription>{description}</FieldDescription>}
			{error && <FieldError>{error}</FieldError>}
		</Field>
	);
};
