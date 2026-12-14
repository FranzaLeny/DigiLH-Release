'use client';

import { CheckIcon, CopyIcon, InfoIcon, type LucideIcon } from 'lucide-react';
import { useMemo, useState } from 'react';

import { STATUS_LABEL } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';
import { formatFullDateTime } from '@/shared/utils/date';
import { InputGroupButton } from '../ui/shadcn/input-group';
import { Label } from '../ui/shadcn/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/shadcn/tooltip';

type BaseProps<T extends object | string | number | null | undefined = string> = {
	label: string;
	icon?: LucideIcon;
	className?: string;
	canCopy?: boolean;
	description?: string;
	formatCopy?: (value: T) => string | null | undefined;
};

export type ReadonlyFieldProps<T extends string | number | null | undefined = string> =
	BaseProps<T> &
		(
			| { value: T; format?: (value: T) => string | number | null | undefined }
			| { value: number; isStatus: true; format?: undefined }
		);
export type ReadonlyFieldObjectProps<T extends object | null | undefined = undefined> =
	BaseProps<T> & { value: T; format: (value: T) => string | number | null | undefined };

export const ReadonlyField = <
	T extends string | number | null | undefined = string,
	O extends object | null | undefined = undefined
>(
	props: ReadonlyFieldProps<T> | ReadonlyFieldObjectProps<O>
) => {
	const {
		value,
		label,
		icon: Icon,
		className,
		canCopy = true,
		description,
		format,
		formatCopy
	} = props;

	const [copied, setCopied] = useState(false);

	const formattedValue = useMemo(() => {
		if ('isStatus' in props && props.isStatus) {
			return STATUS_LABEL[props.value as keyof typeof STATUS_LABEL];
		}
		if (typeof format === 'function') {
			type AnyFormatFn = (v: T | O) => string | null | undefined;
			return (format as AnyFormatFn)(value);
		}
		return value;
	}, [value, format, props]);
	const handleCopy = async () => {
		try {
			const textValue = typeof formattedValue === 'number' ? String(formattedValue) : formattedValue;
			type AnyCopyFn = (v: T | O) => string | null | undefined;
			const copyValue = (formatCopy as AnyCopyFn)?.(value as T | O) || textValue;
			if (!copyValue || !canCopy) {
				return;
			}

			await navigator.clipboard.writeText(copyValue);
			setCopied(true);

			setTimeout(() => setCopied(false), 2000);
		} catch {}
	};

	return typeof formattedValue !== 'number' && !formattedValue ? null : (
		<div className={cn('min-w-full space-y-0.5', className)}>
			<div className='flex h-fit min-h-9 items-center justify-between gap-2'>
				{Icon && <Icon className='text-muted-foreground h-4 w-4' />}
				<Label className='flex-1' htmlFor={label}>
					{label}
				</Label>
				{description && (
					<Tooltip>
						<TooltipTrigger>
							<InfoIcon className='text-muted-foreground h-4 w-4' />
						</TooltipTrigger>
						<TooltipContent>{description}</TooltipContent>
					</Tooltip>
				)}
				{canCopy && (
					<Tooltip>
						<TooltipTrigger render={<InputGroupButton onClick={handleCopy} size='sm' variant='ghost' />}>
							{copied ? <CheckIcon /> : <CopyIcon />}
						</TooltipTrigger>
						<TooltipContent>{copied ? 'Tersalin!' : 'Salin ke clipboard'}</TooltipContent>
					</Tooltip>
				)}
			</div>
			<div className='border-input dark:bg-input/30 flex h-fit min-h-9 w-full min-w-0 items-center rounded-md border bg-transparent px-2.5 py-1 text-base shadow-xs md:text-sm'>
				{formattedValue}
			</div>
		</div>
	);
};

type ReadonlyAuthorFieldProps = {
	updatedByUser?: { name: string } | null | undefined;
	ceratedByUser?: { name: string } | null | undefined;
	createdByUser?: { name: string } | null | undefined;
	createdAt?: string | null | undefined;
	updatedAt?: string | null | undefined;
	className?: string;
};

export const ReadonlyAuthorField = (props: ReadonlyAuthorFieldProps) => {
	const { updatedByUser, createdAt, ceratedByUser, createdByUser, updatedAt, className } = props;
	const creator = createdByUser ?? ceratedByUser;

	return (
		<div
			className={cn(
				'bg-muted text-foreground min-w-full space-y-1 rounded-lg border p-4 font-mono text-xs',
				className
			)}
		>
			<p>Informasi Pembuatan :</p>
			<p>
				{creator && <span>Dibuat oleh {creator.name}, </span>}
				{createdAt && <span>pada hari {formatFullDateTime(createdAt)}</span>}
			</p>
			<p>
				{updatedByUser && <span>Diperbarui oleh {updatedByUser.name}, </span>}
				{updatedAt && <span>pada {formatFullDateTime(updatedAt)}</span>}
			</p>
		</div>
	);
};
