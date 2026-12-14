'use client';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from '@/shared/components/ui/shadcn/combobox';

export type JenisAkunOption = {
	readonly name: string;
	readonly label: string;
	readonly value?: string;
};

export type FieldJenisAkunProps = {
	label: string;
	description?: string;
	options: readonly JenisAkunOption[];
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	placeholder?: string;
	className?: string;
	onValueChange?: (value: JenisAkunOption | null) => void;
	value?: JenisAkunOption | null;
	errorMessage?: string | string[];
	isLoading?: boolean;
};

export const FieldJenisAkun = (props: FieldJenisAkunProps) => {
	const {
		label,
		description,
		disabled,
		readOnly,
		required,
		placeholder = `Pilih ${label}`,
		className,
		options,
		onValueChange,
		value,
		errorMessage,
		isLoading
	} = props;

	const isInvalid = Boolean(Array.isArray(errorMessage) ? errorMessage.length : errorMessage);

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			isInvalid={isInvalid}
			label={label}
			required={required}
		>
			<Combobox<JenisAkunOption, false>
				autoHighlight
				disabled={disabled}
				items={options}
				itemToStringLabel={(item) => item.label}
				itemToStringValue={(item) => item.label}
				modal
				multiple={false}
				onValueChange={onValueChange}
				readOnly={readOnly}
				value={value || null}
			>
				<ComboboxInput
					aria-invalid={isInvalid}
					disabled={disabled}
					isLoading={isLoading}
					placeholder={placeholder}
					readOnly={readOnly}
				/>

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
export type FieldMultipleJenisAkunProps = Omit<FieldJenisAkunProps, 'value' | 'onValueChange'> & {
	value?: JenisAkunOption[] | null;
	onValueChange?: (value: JenisAkunOption[]) => void;
};

export const FieldMultipleJenisAkun = (props: FieldMultipleJenisAkunProps) => {
	const {
		label,
		description,
		disabled,
		readOnly,
		required,
		placeholder = `Pilih ${label}`,
		className,
		options,
		onValueChange,
		value,
		errorMessage,
		isLoading
	} = props;

	const isInvalid = Boolean(Array.isArray(errorMessage) ? errorMessage.length : errorMessage);

	return (
		<FieldWrapper
			className={className}
			description={description}
			errorMessage={errorMessage}
			isInvalid={isInvalid}
			label={label}
			required={required}
		>
			<Combobox<JenisAkunOption, true>
				autoHighlight
				disabled={disabled}
				items={options}
				itemToStringLabel={(item) => item.label}
				itemToStringValue={(item) => item.label}
				modal
				multiple={true}
				onValueChange={onValueChange}
				readOnly={readOnly}
				value={value || []}
			>
				<ComboboxInput
					aria-invalid={isInvalid}
					disabled={disabled}
					isLoading={isLoading}
					placeholder={placeholder}
					readOnly={readOnly}
				/>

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
