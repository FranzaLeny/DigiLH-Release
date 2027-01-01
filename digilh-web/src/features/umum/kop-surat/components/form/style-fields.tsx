'use client';

import {
	AArrowDown,
	AArrowUp,
	AlignCenterIcon,
	AlignLeftIcon,
	AlignRightIcon,
	BoldIcon,
	FoldHorizontalIcon,
	FoldVerticalIcon,
	ItalicIcon,
	RotateCcwIcon,
	TypeIcon,
	UnfoldHorizontalIcon,
	UnfoldVerticalIcon
} from 'lucide-react';
import type { FieldPath, FieldPathValue } from 'react-hook-form';
import {
	type Control,
	type DeepPartial,
	type FieldValues,
	type Path,
	useController
} from 'react-hook-form';

import { type FieldPathNumber, FormNumberField } from '@/shared/components/field/number';
import { FormSelectField } from '@/shared/components/field/select';
import { Button } from '@/shared/components/ui/button';
import { ButtonGroup } from '@/shared/components/ui/shadcn/button-group';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger
} from '@/shared/components/ui/shadcn/dropdown-menu';
import { Field, FieldLabel } from '@/shared/components/ui/shadcn/field';
import { ToggleGroup, ToggleGroupItem } from '@/shared/components/ui/shadcn/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/shadcn/tooltip';
import { cn } from '@/shared/utils/css';

type TextStyle =
	| {
			fontSize?: number;
			fontWeight?: string;
			fontStyle?: string;
			textAlign?: string;
			textTransform?: string;
			fontFamily?: string;
			letterSpacing?: number;
			lineHeight?: number;
	  }
	| null
	| undefined;

type FieldPathTextStyle<T extends FieldValues> = {
	[K in FieldPath<T>]: FieldPathValue<T, K> extends TextStyle ? K : never;
}[FieldPath<T>];

type StyleFieldsProps<T extends FieldValues> = {
	control: Control<T>;
	name: FieldPathTextStyle<T>;
	value?: string | null;
};

const ITEMS_FONT_FAMILY = [
	{ label: 'Geist (Default)', value: 'Geist' },
	{ label: 'Arial', value: 'Arial' },
	{ label: 'Bookman', value: 'Bookman' },
	{ label: 'Calibri', value: 'Calibri' },
	{ label: 'Times New Roman', value: 'Times New Roman' }
];

const TOGGLE_ITEM_CLASS =
	'aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90';

const TOGGLE_ITEM_ERROR_CLASS =
	'border-destructive bg-destructive/10 text-destructive hover:bg-destructive/20';

const FormFontStyleToggle = <T extends FieldValues>({ control, name }: StyleFieldsProps<T>) => {
	const {
		field: weightField,
		fieldState: { error: weightError }
	} = useController({ control, name: `${name}.fontWeight` as Path<T> });
	const {
		field: styleField,
		fieldState: { error: styleError }
	} = useController({ control, name: `${name}.fontStyle` as Path<T> });

	const values: string[] = [];
	if (weightField.value === 'bold') values.push('bold');
	if (styleField.value === 'italic') values.push('italic');

	return (
		<Tooltip>
			<TooltipTrigger render={<div className='inline-flex' />}>
				<ToggleGroup
					multiple
					onValueChange={(nextValues) => {
						const next = nextValues.map(String);
						weightField.onChange(next.includes('bold') ? 'bold' : 'normal');
						styleField.onChange(next.includes('italic') ? 'italic' : 'normal');
					}}
					spacing={0}
					value={values}
					variant='outline'
				>
					<ToggleGroupItem
						aria-label='Bold'
						className={cn(weightError ? TOGGLE_ITEM_ERROR_CLASS : TOGGLE_ITEM_CLASS)}
						title='Bold'
						value='bold'
					>
						<BoldIcon />
					</ToggleGroupItem>
					<ToggleGroupItem
						aria-label='Italic'
						className={cn(styleError ? TOGGLE_ITEM_ERROR_CLASS : TOGGLE_ITEM_CLASS)}
						title='Italic'
						value='italic'
					>
						<ItalicIcon />
					</ToggleGroupItem>
				</ToggleGroup>
			</TooltipTrigger>
			<TooltipContent>
				<p>Atur gaya teks</p>
				{weightError && <p className='text-destructive'>{weightError.message}</p>}
				{styleError && <p className='text-destructive'>{styleError.message}</p>}
			</TooltipContent>
		</Tooltip>
	);
};

const FormTextAlignToggle = <T extends FieldValues>({ control, name }: StyleFieldsProps<T>) => {
	const {
		field,
		fieldState: { error: textAlignError }
	} = useController({ control, name: `${name}.textAlign` as Path<T> });

	const activeValue = typeof field.value === 'string' && field.value ? field.value : 'left';
	const itemClass = textAlignError ? TOGGLE_ITEM_ERROR_CLASS : TOGGLE_ITEM_CLASS;

	return (
		<Tooltip>
			<TooltipTrigger render={<div className='inline-flex' />}>
				<ToggleGroup
					onValueChange={(nextValues) => {
						const next = nextValues[0];
						if (next !== undefined) field.onChange(String(next));
					}}
					spacing={0}
					value={[activeValue]}
					variant='outline'
				>
					<ToggleGroupItem aria-label='Kiri' className={itemClass} title='Kiri' value='left'>
						<AlignLeftIcon />
					</ToggleGroupItem>
					<ToggleGroupItem aria-label='Tengah' className={itemClass} title='Tengah' value='center'>
						<AlignCenterIcon />
					</ToggleGroupItem>
					<ToggleGroupItem aria-label='Kanan' className={itemClass} title='Kanan' value='right'>
						<AlignRightIcon />
					</ToggleGroupItem>
				</ToggleGroup>
			</TooltipTrigger>
			<TooltipContent>
				<p>Atur perataan teks</p>
				{textAlignError && <p className='text-destructive'>{textAlignError.message}</p>}
			</TooltipContent>
		</Tooltip>
	);
};

const FormTextTransformToggle = <T extends FieldValues>({ control, name }: StyleFieldsProps<T>) => {
	const {
		field,
		fieldState: { error: textTransformError }
	} = useController({ control, name: `${name}.textTransform` as Path<T> });

	const activeValue = typeof field.value === 'string' && field.value ? field.value : 'none';
	const itemClass = textTransformError ? TOGGLE_ITEM_ERROR_CLASS : TOGGLE_ITEM_CLASS;

	return (
		<Tooltip>
			<TooltipTrigger render={<div className='inline-flex' />}>
				<ToggleGroup
					onValueChange={(nextValues) => {
						const next = nextValues[0];
						if (next !== undefined) field.onChange(String(next));
					}}
					spacing={0}
					value={[activeValue]}
					variant='outline'
				>
					<ToggleGroupItem aria-label='Normal' className={itemClass} title='Normal' value='none'>
						Aa
					</ToggleGroupItem>
					<ToggleGroupItem
						aria-label='Huruf Besar'
						className={itemClass}
						title='Huruf Besar'
						value='uppercase'
					>
						AA
					</ToggleGroupItem>
					<ToggleGroupItem
						aria-label='Huruf Kecil'
						className={itemClass}
						title='Huruf Kecil'
						value='lowercase'
					>
						aa
					</ToggleGroupItem>
				</ToggleGroup>
			</TooltipTrigger>
			<TooltipContent>
				<p>Atur gaya teks</p>
				{textTransformError && <p className='text-destructive'>{textTransformError.message}</p>}
			</TooltipContent>
		</Tooltip>
	);
};

const getDefaultValue = <
	T extends FieldValues,
	O extends Readonly<DeepPartial<T>> | undefined,
	P extends Path<T>
>(
	obj: O,
	path: P
) => {
	if (!obj || typeof path !== 'string') {
		return undefined as DeepPartial<T>[P];
	}
	return path.split('.').reduce((acc: unknown, part) => {
		return acc && acc[part as keyof typeof acc] !== undefined
			? acc[part as keyof typeof acc]
			: undefined;
	}, obj) as DeepPartial<T>[P];
};

type FormNumberToggleProps<T extends FieldValues> = {
	control: Control<T>;
	name: Path<T>;
	step?: number;
	min?: number;
	max?: number;
	increaseIcon?: React.ElementType;
	decreaseIcon?: React.ElementType;
	increaseTitle?: string;
	decreaseTitle?: string;
	defaultValue?: number;
	label?: string;
	resetTitle?: number;
	showValue?: boolean;
};

const FormNumberToggle = <T extends FieldValues>(params: FormNumberToggleProps<T>) => {
	const {
		control,
		name,
		step = 1,
		min,
		max,
		increaseIcon: IncreaseIcon = UnfoldVerticalIcon,
		decreaseIcon: DecreaseIcon = FoldVerticalIcon,
		increaseTitle = 'Tambah',
		decreaseTitle = 'Kurangi',
		defaultValue = 0,
		label = 'Atur Teks',
		showValue = true
	} = params;
	const {
		field,
		fieldState: { error: numberError },
		formState: { defaultValues }
	} = useController({ control, name });
	const formDefaultValue = getDefaultValue(defaultValues, name);
	const val = Number(field.value ?? formDefaultValue ?? defaultValue);

	const handleDecrease = () => {
		const newVal = Number((val - step).toFixed(2));
		if (min !== undefined && newVal < min) return;
		field.onChange(newVal);
	};

	const handleIncrease = () => {
		const newVal = Number((val + step).toFixed(2));
		if (max !== undefined && newVal > max) return;
		field.onChange(newVal);
	};

	return (
		<Tooltip>
			<TooltipTrigger render={<ButtonGroup />}>
				<Button
					onClick={handleIncrease}
					size='icon'
					title={increaseTitle}
					type='button'
					variant={numberError ? 'destructive' : 'outline'}
				>
					<IncreaseIcon className='size-4' />
				</Button>
				<Button
					onClick={() => field.onChange(defaultValue)}
					size='icon'
					title='Reset'
					type='button'
					variant={numberError ? 'destructive' : 'outline'}
				>
					{showValue ? <span className='text-xs'>{val}</span> : <RotateCcwIcon className='size-4' />}
				</Button>
				<Button
					onClick={handleDecrease}
					size='icon'
					title={decreaseTitle}
					type='button'
					variant={numberError ? 'destructive' : 'outline'}
				>
					<DecreaseIcon className='size-4' />
				</Button>
			</TooltipTrigger>
			<TooltipContent>
				<p>{label}</p>
				{numberError && <p className='text-destructive'>{numberError.message}</p>}
			</TooltipContent>
		</Tooltip>
	);
};

const FormFontFamilyToggle = <T extends FieldValues>({ control, name }: StyleFieldsProps<T>) => {
	const { field } = useController({ control, name: `${name}.fontFamily` as Path<T> });

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={<Button size='icon' title='Nama Font' type='button' variant='outline' />}
			>
				<TypeIcon className='size-4' />
			</DropdownMenuTrigger>
			<DropdownMenuContent align='start'>
				<DropdownMenuRadioGroup onValueChange={field.onChange} value={field.value || 'Geist'}>
					{ITEMS_FONT_FAMILY.map((item) => (
						<DropdownMenuRadioItem key={item.value} value={item.value}>
							<span style={{ fontFamily: item.value === 'Geist' ? 'inherit' : item.value }}>
								{item.label}
							</span>
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};

export const TextStyleFields = <T extends FieldValues>({
	control,
	name,
	value
}: StyleFieldsProps<T>) => {
	return value ? (
		<div className='bg-secondary/10 mb-4 grid grid-cols-1 rounded-md border p-4'>
			<Field>
				<FieldLabel>Format Teks</FieldLabel>
				<div className='flex flex-wrap gap-2'>
					<FormFontFamilyToggle control={control} name={name} />
					<FormNumberToggle
						control={control}
						decreaseIcon={AArrowDown}
						decreaseTitle='Perkecil Ukuran Font'
						defaultValue={12}
						increaseIcon={AArrowUp}
						increaseTitle='Perbesar Ukuran Font'
						label='Ukuran Font'
						name={`${name}.fontSize` as Path<T>}
						step={1}
					/>
					<FormFontStyleToggle control={control} name={name} />
					<FormTextAlignToggle control={control} name={name} />

					<FormNumberToggle
						control={control}
						decreaseIcon={FoldHorizontalIcon}
						decreaseTitle='Kurangi Jarak Huruf'
						increaseIcon={UnfoldHorizontalIcon}
						increaseTitle='Tambah Jarak Huruf'
						label='Jarak Huruf'
						name={`${name}.letterSpacing` as Path<T>}
						step={0.05}
					/>
					<FormTextTransformToggle control={control} name={name} />
					<FormNumberToggle
						control={control}
						decreaseTitle='Kurangi Tinggi Baris'
						defaultValue={1.25}
						increaseTitle='Tambah Tinggi Baris'
						label='Tinggi Baris'
						name={`${name}.lineHeight` as Path<T>}
						step={0.05}
					/>
				</div>
			</Field>
		</div>
	) : null;
};

const ITEMS_OBJECT_FIT = [
	{ label: 'Contain', value: 'contain' },
	{ label: 'Cover', value: 'cover' }
];

type LogoStyle =
	| { width?: number | null; height?: number | null; objectFit?: 'contain' | 'cover' }
	| null
	| undefined;

type FieldPathLogoStyle<T extends FieldValues> = {
	[K in FieldPath<T>]: FieldPathValue<T, K> extends LogoStyle ? K : never;
}[FieldPath<T>];

type LogoStyleFieldsProps<T extends FieldValues> = {
	control: Control<T>;
	name: FieldPathLogoStyle<T>;
	error?: string;
	className?: string;
};

export const LogoStyleFields = <T extends FieldValues>(params: LogoStyleFieldsProps<T>) => {
	const { control, name, error, className } = params;
	return (
		<div
			className={cn(
				'bg-secondary/10 mb-4 grid grid-cols-1 gap-4 rounded-md border p-4 md:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]',
				error ? 'border-destructive' : 'border-border',
				className
			)}
		>
			<FormNumberField
				control={control}
				fieldName={`${name}.width` as FieldPathNumber<T>}
				label='Lebar Logo (cm)'
			/>
			<FormNumberField
				control={control}
				fieldName={`${name}.height` as FieldPathNumber<T>}
				label='Tinggi Logo (cm)'
			/>
			<FormSelectField
				control={control}
				fieldName={`${name}.objectFit` as Path<T>}
				items={ITEMS_OBJECT_FIT}
				label='Tampilan Logo (Object Fit)'
			/>
		</div>
	);
};
