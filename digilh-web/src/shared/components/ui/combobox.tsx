'use client';

import { Combobox as ComboboxPrimitive } from '@base-ui/react';
import { ChevronDownIcon, Loader2Icon, XIcon } from 'lucide-react';

import {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxChipsInput,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxSeparator,
	ComboboxValue,
	useComboboxAnchor
} from '@/shared/components/ui/shadcn/combobox';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '@/shared/components/ui/shadcn/input-group';
import { cn } from '@/shared/utils/css';

type ComboboxTriggerProps = ComboboxPrimitive.Trigger.Props & { isLoading?: boolean };

const ComboboxTrigger = ({
	className,
	children,
	isLoading,
	disabled,
	...props
}: ComboboxTriggerProps) => {
	return (
		<ComboboxPrimitive.Trigger
			className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
			data-slot='combobox-trigger'
			disabled={disabled || isLoading}
			{...props}
		>
			{children}
			{isLoading ? (
				<Loader2Icon className='text-muted-foreground pointer-events-none size-4 animate-spin' />
			) : (
				<ChevronDownIcon className='text-muted-foreground pointer-events-none size-4' />
			)}
		</ComboboxPrimitive.Trigger>
	);
};

const ComboboxClear = ({ className, ...props }: ComboboxPrimitive.Clear.Props) => {
	return (
		<ComboboxPrimitive.Clear
			className={cn(className)}
			data-slot='combobox-clear'
			render={<InputGroupButton size='icon-xs' variant='ghost' />}
			{...props}
		>
			<XIcon className='pointer-events-none' />
		</ComboboxPrimitive.Clear>
	);
};

type ComboboxInputProps = ComboboxPrimitive.Input.Props & {
	showTrigger?: boolean;
	showClear?: boolean;
	isLoading?: boolean;
};

const ComboboxInput = ({
	className,
	children,
	disabled = false,
	showTrigger = true,
	showClear = false,
	isLoading = false,
	...props
}: ComboboxInputProps) => {
	return (
		<InputGroup className={cn('w-auto', className)}>
			<ComboboxPrimitive.Input render={<InputGroupInput disabled={disabled} />} {...props} />
			<InputGroupAddon align='inline-end'>
				{showTrigger && (
					<InputGroupButton
						className='group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent'
						data-slot='input-group-button'
						disabled={disabled || isLoading}
						render={<ComboboxTrigger isLoading={isLoading} />}
						size='icon-xs'
						variant='ghost'
					/>
				)}
				{showClear && !isLoading && <ComboboxClear disabled={disabled} />}
			</InputGroupAddon>
			{children}
		</InputGroup>
	);
};

export {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxChipsInput,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxSeparator,
	ComboboxTrigger,
	ComboboxValue,
	useComboboxAnchor
};
