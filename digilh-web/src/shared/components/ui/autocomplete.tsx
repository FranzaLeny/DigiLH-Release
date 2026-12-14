'use client';

import { Autocomplete as AutocompletePrimitive } from '@base-ui/react/autocomplete';
import { ChevronDownIcon, XIcon } from 'lucide-react';

import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '@/shared/components/ui/shadcn/input-group';
import { cn } from '@/shared/utils/css';

const Autocomplete = AutocompletePrimitive.Root;

const AutocompleteValue = ({ ...props }: AutocompletePrimitive.Value.Props) => {
	return <AutocompletePrimitive.Value data-slot='autocomplete-value' {...props} />;
};

const AutocompleteTrigger = ({
	className,
	children,
	...props
}: AutocompletePrimitive.Trigger.Props) => {
	return (
		<AutocompletePrimitive.Trigger
			className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
			data-slot='autocomplete-trigger'
			{...props}
		>
			{children}
			<ChevronDownIcon className='text-muted-foreground pointer-events-none size-4' />
		</AutocompletePrimitive.Trigger>
	);
};

const AutocompleteClear = ({ className, ...props }: AutocompletePrimitive.Clear.Props) => {
	return (
		<AutocompletePrimitive.Clear
			className={cn(className)}
			data-slot='autocomplete-clear'
			render={<InputGroupButton size='icon-xs' variant='ghost' />}
			{...props}
		>
			<XIcon className='pointer-events-none' />
		</AutocompletePrimitive.Clear>
	);
};

const AutocompleteInput = ({
	className,
	children,
	disabled = false,
	showTrigger = true,
	showClear = false,
	...props
}: AutocompletePrimitive.Input.Props & { showTrigger?: boolean; showClear?: boolean }) => {
	return (
		<AutocompletePrimitive.InputGroup render={<InputGroup className={cn('w-auto', className)} />}>
			<AutocompletePrimitive.Input render={<InputGroupInput disabled={disabled} />} {...props} />
			{(showTrigger || showClear) && (
				<InputGroupAddon align='inline-end'>
					{showClear && <AutocompleteClear disabled={disabled} />}
					{showTrigger && (
						<InputGroupButton
							className='data-pressed:bg-transparent'
							data-slot='input-group-button'
							disabled={disabled}
							render={<AutocompleteTrigger />}
							size='icon-xs'
							variant='ghost'
						/>
					)}
				</InputGroupAddon>
			)}

			{children}
		</AutocompletePrimitive.InputGroup>
	);
};

const AutocompleteContent = ({
	className,
	side = 'bottom',
	sideOffset = 6,
	align = 'start',
	alignOffset = 0,
	anchor,
	...props
}: AutocompletePrimitive.Popup.Props &
	Pick<
		AutocompletePrimitive.Positioner.Props,
		'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'
	>) => {
	return (
		<AutocompletePrimitive.Portal>
			<AutocompletePrimitive.Positioner
				align={align}
				alignOffset={alignOffset}
				anchor={anchor}
				className='isolate z-50'
				side={side}
				sideOffset={sideOffset}
			>
				<AutocompletePrimitive.Popup
					className={cn(
						'group/autocomplete-content data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:fade-in-0 data-open:zoom-in-95 data-closed:fade-out-0 data-closed:zoom-out-95 bg-popover/70 text-popover-foreground ring-foreground/10 data-closed:animate-out data-open:animate-in **:data-[slot$=-item]:data-highlighted:bg-foreground/10 *:data-[slot=input-group]:border-input/30 **:data-[slot$=-separator]:bg-foreground/5 *:data-[slot=input-group]:bg-input/30 **:data-[variant=destructive]:**:text-accent-foreground! **:data-[variant=destructive]:text-accent-foreground! **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[variant=destructive]:focus:bg-foreground/10! relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width))] origin-(--transform-origin) animate-none! overflow-hidden rounded-md shadow-md ring-1 duration-100 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 data-[chips=true]:min-w-(--anchor-width) *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:shadow-none',
						className
					)}
					data-chips={!!anchor}
					data-slot='autocomplete-content'
					{...props}
				/>
			</AutocompletePrimitive.Positioner>
		</AutocompletePrimitive.Portal>
	);
};

const AutocompleteList = ({ className, ...props }: AutocompletePrimitive.List.Props) => {
	return (
		<AutocompletePrimitive.List
			className={cn(
				'no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0',
				className
			)}
			data-slot='autocomplete-list'
			{...props}
		/>
	);
};

const AutocompleteItem = ({ className, ...props }: AutocompletePrimitive.Item.Props) => {
	return (
		<AutocompletePrimitive.Item
			className={cn(
				"data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				className
			)}
			data-slot='autocomplete-item'
			{...props}
		/>
	);
};

const AutocompleteGroup = ({ className, ...props }: AutocompletePrimitive.Group.Props) => {
	return (
		<AutocompletePrimitive.Group
			className={cn(className)}
			data-slot='autocomplete-group'
			{...props}
		/>
	);
};

const AutocompleteLabel = ({ className, ...props }: AutocompletePrimitive.GroupLabel.Props) => {
	return (
		<AutocompletePrimitive.GroupLabel
			className={cn('text-muted-foreground px-2 py-1.5 text-xs', className)}
			data-slot='autocomplete-label'
			{...props}
		/>
	);
};

const AutocompleteCollection = ({ ...props }: AutocompletePrimitive.Collection.Props) => {
	return <AutocompletePrimitive.Collection data-slot='autocomplete-collection' {...props} />;
};

const AutocompleteEmpty = ({ className, ...props }: AutocompletePrimitive.Empty.Props) => {
	return (
		<AutocompletePrimitive.Empty
			className={cn(
				'text-muted-foreground hidden w-full justify-center py-2 text-center text-sm group-data-empty/autocomplete-content:flex',
				className
			)}
			data-slot='autocomplete-empty'
			{...props}
		/>
	);
};

const AutocompleteSeparator = ({ className, ...props }: AutocompletePrimitive.Separator.Props) => {
	return (
		<AutocompletePrimitive.Separator
			className={cn('bg-border -mx-1 my-1 h-px', className)}
			data-slot='autocomplete-separator'
			{...props}
		/>
	);
};

export {
	Autocomplete,
	AutocompleteCollection,
	AutocompleteContent,
	AutocompleteEmpty,
	AutocompleteGroup,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteLabel,
	AutocompleteList,
	AutocompleteSeparator,
	AutocompleteTrigger,
	AutocompleteValue
};
