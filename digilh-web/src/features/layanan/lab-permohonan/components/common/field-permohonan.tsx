'use client';

import { Combobox as ComboboxBase } from '@base-ui/react';
import { useEffect, useId, useMemo, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { FieldWrapper } from '@/shared/components/field/field-wrapper';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger
} from '@/shared/components/ui/shadcn/combobox';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	mergeSelectedItems,
	useComboboxAsyncSearch
} from '@/shared/hooks/use-combobox-async-search';
import { cn } from '@/shared/utils/css';
import { useGetLabPermohonanList } from '../../hooks';
import type { GetLabPermohonanListParams, LabPermohonanListItem } from '../../types';

export type SelectPermohonanProps = Omit<
	React.ComponentProps<typeof Combobox<LabPermohonanListItem, false>>,
	'value' | 'onValueChange' | 'defaultValue' | 'items' | 'children' | 'id' | 'filter'
> & {
	id?: string;
	onChange?: (id: string | null) => void;
	onValueChange?: (permohonan: LabPermohonanListItem | null) => void;
	onBlur?: () => void;
	label?: string | React.ReactNode;
	name?: string;
	value?: string | null;
	params?: GetLabPermohonanListParams;
	showClear?: boolean;
	invalid?: boolean;
	placeholder?: string;
	emptyMessage?: string;
	searchInPopup?: boolean;
	className?: string;
	readOnly?: boolean;
	variant?: React.ComponentProps<typeof Button>['variant'];
	filter?: (data: LabPermohonanListItem) => boolean;
	isLoading?: boolean;
};

export const SelectPermohonan = (props: SelectPermohonanProps) => {
	const {
		value,
		onChange,
		onValueChange,
		onBlur,
		params,
		disabled,
		readOnly,
		invalid,
		variant = 'outline',
		placeholder: _placeholder,
		label = 'Permohonan Pengujian',
		name: _name = 'permohonan',
		showClear = true,
		emptyMessage = 'Tidak ada permohonan',
		searchInPopup = false,
		className,
		id,
		filter = () => true,
		isLoading: propLoading,
		...rest
	} = props as SelectPermohonanProps & { onClear?: () => void; inputRef?: unknown };

	const [selected, setSelected] = useState<LabPermohonanListItem | null>();
	const [totalPages, setTotalPages] = useState<number>();

	const { search, isAsyncSearch, handleInputValueChange, handleOpenChange } = useComboboxAsyncSearch(
		{
			totalPages,
			resetKey: JSON.stringify(params ?? null),
			onInputValueChange: rest.onInputValueChange,
			onOpenChange: rest.onOpenChange
		}
	);

	const { data: resPermohonan, isFetching } = useGetLabPermohonanList({
		limit: 100,
		...params,
		search
	});

	useEffect(() => {
		if (resPermohonan?.meta?.totalPages !== undefined) {
			setTotalPages(resPermohonan.meta.totalPages);
		}
	}, [resPermohonan?.meta?.totalPages]);

	const effectiveLoading = propLoading ?? isFetching;

	const handleChange = (perm?: LabPermohonanListItem | null) => {
		setSelected(perm || null);
		onValueChange?.(perm || null);
		onChange?.(perm?.id || null);
	};

	const canClear = showClear && !readOnly && !disabled;

	// biome-ignore lint/correctness/useExhaustiveDependencies: sync selected value
	useEffect(() => {
		if (!resPermohonan?.items?.length || !value) {
			if (!value) setSelected(null);
			return;
		}

		const currentId = selected?.id;
		if (currentId !== value) {
			const match = resPermohonan.items.find((item) => item.id === value);
			if (match) {
				setSelected(match);
			}
		}
	}, [resPermohonan, value]);

	const stringLabel = typeof label === 'string' ? label : '';
	const placeholder =
		_placeholder || (searchInPopup ? `Cari ${stringLabel}...` : `Pilih ${stringLabel}...`);

	const sortedData = useMemo(() => {
		if (!resPermohonan?.items) return [];
		return resPermohonan.items
			.toSorted((a, b) => (b.nomorUrut || 0) - (a.nomorUrut || 0))
			.filter(filter);
	}, [resPermohonan?.items, filter]);

	const mergedItems = useMemo(
		() => mergeSelectedItems({ items: sortedData, selected, isEqual: (a, b) => a.id === b.id }),
		[sortedData, selected]
	);

	return (
		<Combobox<LabPermohonanListItem, false>
			autoHighlight
			{...rest}
			disabled={disabled}
			filteredItems={isAsyncSearch ? mergedItems : undefined}
			isItemEqualToValue={(item, val) => item.id === val.id}
			items={isAsyncSearch ? undefined : mergedItems}
			itemToStringLabel={(item) =>
				`${item.nomor || `Permohonan #${item.nomorUrut}`} - ${item.namaPemohon}`
			}
			itemToStringValue={(item) =>
				`${item.nomor || `Permohonan #${item.nomorUrut}`} - ${item.namaPemohon}`
			}
			limit={isAsyncSearch ? undefined : 10}
			modal={true}
			onInputValueChange={isAsyncSearch ? handleInputValueChange : rest.onInputValueChange}
			onOpenChange={isAsyncSearch ? handleOpenChange : rest.onOpenChange}
			onValueChange={handleChange}
			readOnly={readOnly}
			value={selected || null}
			virtualized={false}
		>
			{searchInPopup ? (
				<ComboboxTrigger
					className={cn(className)}
					isLoading={effectiveLoading}
					render={<Button disabled={disabled || readOnly} variant={variant} />}
				>
					{label}
				</ComboboxTrigger>
			) : (
				<ComboboxInput
					aria-invalid={invalid}
					className={cn(className)}
					disabled={disabled}
					id={id}
					isLoading={effectiveLoading}
					onBlur={onBlur}
					placeholder={placeholder}
					readOnly={readOnly}
					showClear={canClear}
				/>
			)}
			<ComboboxContent align='start' className='min-w-64'>
				{searchInPopup && (
					<ComboboxInput
						aria-invalid={invalid}
						disabled={disabled}
						id={id}
						isLoading={effectiveLoading}
						onBlur={onBlur}
						placeholder={placeholder}
						readOnly={readOnly}
						showClear={canClear}
						showTrigger={false}
					/>
				)}

				<ComboboxBase.Status>
					{isFetching ? (
						<div className='flex items-center justify-center gap-2 py-1 pr-5 pl-2 text-sm leading-5'>
							<Spinner />
							Mencari...
						</div>
					) : null}
				</ComboboxBase.Status>
				{!isFetching && <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>}
				<ComboboxList>
					{(item: LabPermohonanListItem) => (
						<ComboboxItem key={item.id} unselectable='on' value={item}>
							<div className='leading-snug'>
								<div className='font-medium'>
									{item.nomor || `Permohonan #${item.nomorUrut} / ${item.tahun}`}
								</div>
								<div className='text-muted-foreground flex items-center gap-1.5 text-xs'>
									<span>{item.namaPemohon}</span>
									<span>•</span>
									<span>{item.namaLokasi || item.alamatLokasi}</span>
								</div>
							</div>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

export type PermohonanFieldProps = Omit<SelectPermohonanProps, 'value' | 'onChange'> & {
	id?: string;
	label?: string;
	description?: string;
	required?: boolean;
	value?: string | null;
	onChange?: (id: string | null) => void;
	onClear?: () => void;
	errorMessage?: string;
	triggerClassName?: string;
};

export const PermohonanField = (props: PermohonanFieldProps) => {
	const {
		name,
		label = 'Rujukan Permohonan Pengujian',
		description,
		disabled,
		readOnly,
		required,
		invalid,
		errorMessage,
		className,
		triggerClassName,
		id: customId,
		...rest
	} = props;
	const generatedId = useId();
	const id = customId || generatedId;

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
			<SelectPermohonan
				id={id}
				{...rest}
				className={triggerClassName}
				disabled={disabled}
				invalid={isInvalid}
				label={label}
				name={name}
				readOnly={readOnly}
			/>
		</FieldWrapper>
	);
};

export type FormPermohonanFieldProps<U extends FieldValues> = Omit<
	PermohonanFieldProps,
	'value' | 'onChange' | 'onBlur' | 'invalid' | 'inputRef' | 'id'
> & {
	control: Control<U>;
	fieldName: Path<U>;
	onValueChange?: (permohonan: LabPermohonanListItem | null) => void;
};

export const FormPermohonanField = <U extends FieldValues>(props: FormPermohonanFieldProps<U>) => {
	const {
		fieldName,
		control,
		label = 'Rujukan Permohonan Pengujian',
		description,
		disabled,
		...rest
	} = props;

	const {
		field: { value, onChange, onBlur, ref, disabled: disabledField },
		fieldState: { invalid, error },
		formState: { isSubmitting, isLoading: isFormLoading }
	} = useController({ control, name: fieldName, exact: true });

	const isDisabled = isSubmitting || isFormLoading || disabled || disabledField || props.isLoading;

	const errorMessage = invalid
		? typeof error?.message === 'string'
			? error?.message
			: Array.isArray(error)
				? error?.map((i) => i.message).join(', ')
				: JSON.stringify(error)
		: undefined;
	const isInvalid = invalid || !!errorMessage;

	return (
		<PermohonanField
			name={fieldName}
			{...rest}
			description={description}
			disabled={isDisabled}
			errorMessage={errorMessage}
			inputRef={ref}
			invalid={isInvalid}
			label={label}
			onBlur={onBlur}
			onChange={onChange}
			required={props.required}
			value={value}
		/>
	);
};
