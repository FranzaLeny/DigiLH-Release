'use client';

import { GripVerticalIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { Reorder, useDragControls } from 'motion/react';
import { useEffect, useState } from 'react';
import { type Control, type FieldValues, type Path, useController } from 'react-hook-form';

import { Button } from '@/shared/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { FieldLabel } from '@/shared/components/ui/shadcn/field';
import { Kbd } from '@/shared/components/ui/shadcn/kbd';
import { Textarea } from '@/shared/components/ui/shadcn/textarea';
import { cn } from '@/shared/utils/css';

type ItemType = { id: string; text: string };

const generateId = () => {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}
	return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

type SortableCardItemProps = {
	item: ItemType;
	index: number;
	disabled?: boolean;
	readOnly?: boolean;
	onEdit: (index: number) => void;
	onRemove: (index: number) => void;
};

const SortableCardItem = ({
	item,
	index,
	disabled,
	readOnly,
	onEdit,
	onRemove
}: SortableCardItemProps) => {
	const dragControls = useDragControls();

	return (
		<Reorder.Item
			animate={{ opacity: 1, y: 0 }}
			as='div'
			className={cn(
				'group border-border/70 bg-card hover:border-border flex items-start gap-3 rounded-lg border p-3 shadow-2xs transition-colors',
				'select-none'
			)}
			dragControls={dragControls}
			dragListener={false}
			exit={{ opacity: 0, y: -8 }}
			id={item.id}
			initial={{ opacity: 0, y: 8 }}
			value={item}
			whileDrag={{
				scale: 1.015,
				boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
				zIndex: 50,
				cursor: 'grabbing'
			}}
		>
			{!disabled && !readOnly && (
				<button
					aria-label='Pindahkan urutan'
					className='text-muted-foreground/60 hover:text-foreground mt-0.5 cursor-grab touch-none rounded p-0.5 transition-colors active:cursor-grabbing'
					onPointerDown={(e) => dragControls.start(e)}
					tabIndex={-1}
					type='button'
				>
					<GripVerticalIcon className='size-4' />
				</button>
			)}

			<span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-800/10 text-[11px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'>
				{index + 1}
			</span>

			<div className='text-foreground flex-1 text-sm leading-relaxed font-normal break-words whitespace-pre-wrap'>
				{item.text}
			</div>

			{!disabled && !readOnly && (
				<div className='flex shrink-0 items-center gap-1 opacity-80 transition-opacity group-hover:opacity-100'>
					<Button
						className='text-muted-foreground hover:text-foreground'
						onClick={() => onEdit(index)}
						size='icon-xs'
						title='Ubah item'
						type='button'
						variant='ghost'
					>
						<PencilIcon className='size-3.5' />
					</Button>
					<Button
						className='text-destructive/80 hover:bg-destructive/10 hover:text-destructive'
						onClick={() => onRemove(index)}
						size='icon-xs'
						title='Hapus item'
						type='button'
						variant='ghost'
					>
						<Trash2Icon className='size-3.5' />
					</Button>
				</div>
			)}
		</Reorder.Item>
	);
};

export type SortableCardListFieldProps = {
	value?: string[] | null;
	onValueChange?: (value: string[] | null) => void;
	label: string;
	description?: string;
	itemTitle?: string;
	placeholder?: string;
	emptyMessage?: string;
	addButtonText?: string;
	required?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	invalid?: boolean;
	errorMessage?: string | string[];
	className?: string;
};

export const SortableCardListField = ({
	value = [],
	onValueChange,
	label,
	description,
	itemTitle,
	placeholder,
	emptyMessage,
	addButtonText,
	required,
	disabled,
	readOnly,
	invalid,
	errorMessage,
	className
}: SortableCardListFieldProps) => {
	const [items, setItems] = useState<ItemType[]>(() => {
		return (value || []).map((text) => ({ id: generateId(), text }));
	});
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingIndex, setEditingIndex] = useState<number | null>(null);
	const [inputValue, setInputValue] = useState('');

	useEffect(() => {
		setItems((prevItems) => {
			const currentTexts = prevItems.map((i) => i.text);
			const newTexts = value || [];

			const isSame =
				currentTexts.length === newTexts.length &&
				currentTexts.every((text, i) => text === newTexts[i]);

			if (isSame) return prevItems;

			return newTexts.map((text, i) => ({
				id: prevItems[i]?.text === text ? prevItems[i].id : generateId(),
				text
			}));
		});
	}, [value]);

	const handleReorder = (newOrder: ItemType[]) => {
		setItems(newOrder);
		const texts = newOrder.map((i) => i.text);
		onValueChange?.(texts);
	};

	const handleRemove = (index: number) => {
		if (disabled || readOnly) return;
		const nextItems = items.filter((_, i) => i !== index);
		setItems(nextItems);
		const nextTexts = nextItems.map((i) => i.text);
		onValueChange?.(nextTexts.length > 0 ? nextTexts : required ? [] : null);
	};

	const handleOpenAdd = () => {
		if (disabled || readOnly) return;
		setEditingIndex(null);
		setInputValue('');
		setIsModalOpen(true);
	};

	const handleOpenEdit = (index: number) => {
		if (disabled || readOnly) return;
		setEditingIndex(index);
		setInputValue(items[index]?.text || '');
		setIsModalOpen(true);
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setEditingIndex(null);
		setInputValue('');
	};

	const handleSaveModal = () => {
		const trimmed = inputValue.trim();
		if (!trimmed) return;

		let nextItems: ItemType[];
		if (editingIndex !== null) {
			nextItems = items.map((item, idx) => (idx === editingIndex ? { ...item, text: trimmed } : item));
		} else {
			nextItems = [...items, { id: generateId(), text: trimmed }];
		}

		setItems(nextItems);
		onValueChange?.(nextItems.map((i) => i.text));
		handleCloseModal();
	};

	const isInvalid = invalid || !!errorMessage;
	const titleText = itemTitle || label;

	return (
		<div className={cn('flex flex-col gap-2.5', className)}>
			<div className='flex items-center justify-between gap-2'>
				<div>
					<FieldLabel
						className={cn(
							'text-sm font-semibold',
							required && "after:text-destructive after:-ms-1 after:content-['*']"
						)}
					>
						{label}
					</FieldLabel>
					{description && (
						<p className='text-muted-foreground mt-0.5 text-xs leading-normal'>{description}</p>
					)}
				</div>
				{!disabled && !readOnly && (
					<Button className='gap-1.5' onClick={handleOpenAdd} size='sm' type='button' variant='outline'>
						<PlusIcon className='size-3.5' />
						<span>{addButtonText || 'Tambah'}</span>
					</Button>
				)}
			</div>

			{items.length === 0 ? (
				<div
					className={cn(
						'border-border/80 flex flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition-colors',
						isInvalid && 'border-destructive/60 bg-destructive/5'
					)}
				>
					<p className='text-muted-foreground text-xs italic'>
						{emptyMessage || `Belum ada data ${label.toLowerCase()}`}
					</p>
					{!disabled && !readOnly && (
						<Button
							className='mt-2.5 gap-1 text-xs'
							onClick={handleOpenAdd}
							size='sm'
							type='button'
							variant='ghost'
						>
							<PlusIcon className='size-3.5' />
							<span>{addButtonText || 'Tambah Sekarang'}</span>
						</Button>
					)}
				</div>
			) : (
				<Reorder.Group axis='y' className='space-y-2' onReorder={handleReorder} values={items}>
					{items.map((item, index) => (
						<SortableCardItem
							disabled={disabled}
							index={index}
							item={item}
							key={item.id}
							onEdit={handleOpenEdit}
							onRemove={handleRemove}
							readOnly={readOnly}
						/>
					))}
				</Reorder.Group>
			)}

			{isInvalid && (
				<p className='text-destructive text-xs'>
					{Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage}
				</p>
			)}

			<Dialog onOpenChange={(open) => !open && handleCloseModal()} open={isModalOpen}>
				<DialogContent className='sm:max-w-md'>
					<DialogHeader>
						<DialogTitle>
							{editingIndex !== null ? `Ubah ${titleText}` : `Tambah ${titleText}`}
						</DialogTitle>
						<DialogDescription>
							Masukkan rincian teks {titleText.toLowerCase()} di bawah ini.
						</DialogDescription>
					</DialogHeader>
					<div className='space-y-2 py-2'>
						<Textarea
							autoFocus
							className='min-h-28 text-sm'
							onChange={(e) => setInputValue(e.target.value)}
							onKeyDown={(e) => {
								if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
									e.preventDefault();
									handleSaveModal();
								}
							}}
							placeholder={placeholder || `Masukkan ${titleText.toLowerCase()}...`}
							value={inputValue}
						/>
						<p className='text-muted-foreground text-[11px]'>
							Tekan <Kbd className='font-mono text-[10px]'>Ctrl + Enter</Kbd> untuk menyimpan cepat
						</p>
					</div>
					<DialogFooter>
						<Button onClick={handleCloseModal} type='button' variant='outline'>
							Batal
						</Button>
						<Button disabled={!inputValue.trim()} onClick={handleSaveModal} type='button'>
							{editingIndex !== null ? 'Simpan Perubahan' : 'Tambah'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};

type FormSortableCardListFieldProps<U extends FieldValues, C, O = U> = Omit<
	SortableCardListFieldProps,
	'value' | 'invalid' | 'errorMessage'
> & { control: Control<U, C, O>; fieldName: Path<U> };

export const FormSortableCardListField = <U extends FieldValues, C = unknown, O = U>(
	props: FormSortableCardListFieldProps<U, C, O>
) => {
	const { control, fieldName, onValueChange, ...rest } = props;
	const {
		field: { value, onChange, disabled },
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

	const handleChange = (val: string[] | null) => {
		onValueChange?.(val);
		const result = val === null ? (props.required ? [] : null) : val;
		onChange(result);
	};

	return (
		<SortableCardListField
			{...rest}
			disabled={isDisabled}
			errorMessage={errorMessage}
			invalid={invalid}
			onValueChange={handleChange}
			value={value}
		/>
	);
};
