'use client';

import { PlusIcon } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from '@/shared/components/ui/shadcn/combobox';
import { cn } from '@/shared/utils/css';
import { useGetRkaSubGiatRinciKetList } from '../../hooks';
import type { RkaSubGiatRinciKetRow } from '../../types';

export type SelectKeteranganProps = Omit<
	React.ComponentProps<typeof Combobox<RkaSubGiatRinciKetRow, false>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'virtualized' | 'children' | 'id'
> & {
	id?: string;
	rkaSubGiatAktifId: string;
	onChange?: (id: string | null) => void;
	onBlur?: () => void;
	label?: string;
	name?: string;
	value?: string | null;
	onValueChange?: (value: RkaSubGiatRinciKetRow | null) => void;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	className?: string;
	readOnly?: boolean;
	isLoading?: boolean;
};

export const SelectKeterangan = (props: SelectKeteranganProps) => {
	const {
		rkaSubGiatAktifId,
		value,
		onChange,
		onBlur,
		onValueChange,
		disabled,
		readOnly,
		invalid,
		placeholder: _placeholder,
		label = 'Keterangan',
		name = 'keteranganId',
		showClear = true,
		emptyMessage = 'Belum ada keterangan',
		className,
		id,
		isLoading: propLoading,
		...rest
	} = props;

	const [selected, setSelected] = useState<RkaSubGiatRinciKetRow | null>(null);
	const { data: resKet, isFetching } = useGetRkaSubGiatRinciKetList(
		{ rkaSubGiatAktifId, limit: 500 },
		{ enabled: Boolean(rkaSubGiatAktifId) }
	);
	const effectiveLoading = propLoading ?? isFetching;

	const handleChange = (item?: RkaSubGiatRinciKetRow | null) => {
		const nextItem = item || null;
		setSelected(nextItem);
		onValueChange?.(nextItem);
		onChange?.(nextItem?.id || null);
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: selected is synced from resKet and value
	useEffect(() => {
		if (!resKet?.items) return;
		if (!value) {
			setSelected(null);
			return;
		}
		const match = resKet.items.find((item) => item.id === value) || null;
		if (selected?.id !== match?.id) {
			setSelected(match);
		}
	}, [resKet, value]);

	const placeholder = _placeholder || `Pilih ${label}...`;

	return (
		<Combobox<RkaSubGiatRinciKetRow, false>
			autoHighlight
			limit={50}
			{...rest}
			disabled={disabled}
			items={resKet?.items || []}
			itemToStringLabel={(item) => item.nama}
			itemToStringValue={(item) => item.id}
			modal={true}
			onInputValueChange={() => {}}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={selected}
			virtualized={false}
		>
			<ComboboxInput
				aria-invalid={invalid}
				className={cn(className)}
				disabled={disabled}
				id={id}
				isLoading={effectiveLoading}
				name={name}
				onBlur={onBlur}
				placeholder={placeholder}
				readOnly={readOnly}
				showClear={canClear}
			/>
			<ComboboxContent align='start' className='min-w-72'>
				<ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
				<ComboboxList>
					{(item: RkaSubGiatRinciKetRow) => (
						<ComboboxItem className='text-sm' key={item.id} unselectable='on' value={item}>
							<div className='flex w-full items-center justify-between gap-2'>
								<span>{item.nama}</span>
								<Badge className='shrink-0 text-[10px]' variant='outline'>
									{item.sipdId ? 'SIPD' : 'Lokal'}
								</Badge>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

type FormKeteranganFieldProps<U extends FieldValues> = Omit<
	SelectKeteranganProps,
	'value' | 'onChange' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	label?: string;
	description?: string;
	triggerClassName?: string;
	required?: boolean;
	onQuickCreate?: () => void;
};

export const FormKeteranganField = <U extends FieldValues>(props: FormKeteranganFieldProps<U>) => {
	const {
		fieldName,
		control,
		label = 'Keterangan',
		description,
		disabled,
		readOnly,
		triggerClassName,
		className,
		required,
		onQuickCreate,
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
			? error.message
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
			required={required}
		>
			<div className='flex items-center gap-2'>
				<div className='min-w-0 flex-1'>
					<SelectKeterangan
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
						value={value ?? null}
					/>
				</div>
				{onQuickCreate && !readOnly && (
					<Button
						disabled={isDisabled}
						onClick={onQuickCreate}
						size='icon'
						title='Tambah Keterangan Baru'
						type='button'
						variant='outline'
					>
						<PlusIcon className='size-4' />
					</Button>
				)}
			</div>
		</FieldWrapper>
	);
};
