'use client';
import { InfoIcon } from 'lucide-react';
import { useRef } from 'react';

import { cn } from '@/shared/utils/css';
import { Field, FieldLabel } from '../ui/shadcn/field';
import { InputGroupButton } from '../ui/shadcn/input-group';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/shadcn/popover';

type FieldWrapperProps = {
	label: string;
	description?: string;
	errorMessage?: string | string[];
	isInvalid?: boolean;
	children?: React.ReactNode;
	id?: string;
	required?: boolean;
	className?: string;
	orientation?: 'vertical' | 'horizontal' | 'responsive';
};

export const FieldWrapper = (props: FieldWrapperProps) => {
	const {
		label,
		description,
		errorMessage,
		isInvalid,
		children,
		id,
		required,
		className,
		orientation = 'vertical'
	} = props;
	const ref = useRef<HTMLLabelElement>(null);
	return (
		<Field
			className={cn(orientation === 'vertical' ? 'min-w-full' : '', className)}
			data-invalid={isInvalid}
			orientation={orientation}
		>
			<FieldLabel
				className={cn(
					'relative',
					required && "after:text-destructive after:-ms-1.5 after:content-['*']"
				)}
				htmlFor={id}
				ref={ref}
			>
				{label}
				{(isInvalid || description) && (
					<Popover>
						<PopoverTrigger
							openOnHover
							render={
								<InputGroupButton
									aria-label='type-toggle'
									className='absolute right-0 ml-auto size-5 rounded-full'
									size='icon-xs'
									tabIndex={-1}
									variant='ghost'
								/>
							}
						>
							<InfoIcon className='group-data-[invalid=true]/field:text-destructive/70' />
						</PopoverTrigger>
						<PopoverContent
							align='start'
							className={cn(
								'max-h-44 min-w-44 overflow-auto px-3 py-2',
								isInvalid && 'border-destructive/50 border'
							)}
							side='right'
						>
							{description && <p className='text-xs'>{description}</p>}
							{isInvalid && Array.isArray(errorMessage) ? (
								errorMessage?.map((v, i) => (
									<p className='text-xs' key={i}>
										{v}
									</p>
								))
							) : (
								<p className='text-xs'>{errorMessage}</p>
							)}
						</PopoverContent>
					</Popover>
				)}
			</FieldLabel>
			{children}
		</Field>
	);
};
