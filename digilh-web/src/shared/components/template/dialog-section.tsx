'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useState } from 'react';

import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogHeader,
	AlertDialogTitle
} from '@/shared/components/ui/shadcn/alert-dialog';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { InterceptRouteProvider } from '@/shared/providers/intercept-route-provider';
import { cn } from '@/shared/utils/css';
import { StatusBadge } from '../ui/status';

type DialogSectionProps = {
	children: (onClose: (route?: unknown) => void) => React.ReactNode;
	title: string;
	className?: string;
	description?: string;
	status?: number | null;
	path?: string;
	isIntercept?: boolean;
	isAlert?: boolean;
};

export const DialogSection = ({
	children,
	title,
	className,
	description,
	status,
	path,
	isIntercept = true,
	isAlert = false
}: DialogSectionProps) => {
	const [open, setOpen] = useState(true);
	const titleId = useId();
	const pathName = usePathname();
	const { back, push } = useRouter();
	useEffect(() => {
		setOpen(true);
		return () => {
			setOpen(false);
		};
	}, []);

	const handleOpenChange = useCallback(
		(open: boolean, route?: unknown) => {
			setOpen(open);
			if (!open) {
				if (typeof route === 'string') {
					push(route);
				} else {
					back();
				}
			}
		},
		[back, push]
	);
	const isOpen = open && (!path || pathName === path);
	if (!isOpen) return null;

	const content = (
		<InterceptRouteProvider value={isIntercept}>
			{children((route) => handleOpenChange(false, route))}
		</InterceptRouteProvider>
	);

	const sharedContentClassName = cn(
		'@container grid max-h-[95svh] max-w-[95vw] grid-rows-[auto_1fr_auto] gap-0 p-0 sm:max-w-2xl',
		className
	);

	if (isAlert) {
		return (
			<AlertDialog onOpenChange={handleOpenChange} open={isOpen}>
				<AlertDialogContent
					aria-describedby={undefined}
					aria-labelledby={titleId}
					className={sharedContentClassName}
				>
					<AlertDialogHeader className='flex w-full flex-col gap-2 p-6 pb-2 text-left sm:place-items-stretch'>
						<AlertDialogTitle
							className='flex w-full items-center gap-2 text-base leading-none'
							id={titleId}
						>
							<div className='flex-1'>{title}</div>
							{typeof status === 'number' && <StatusBadge status={status} />}
						</AlertDialogTitle>
						<AlertDialogDescription className='h-fit min-h-0 text-xs'>
							{description}
						</AlertDialogDescription>
					</AlertDialogHeader>
					{content}
				</AlertDialogContent>
			</AlertDialog>
		);
	}

	return (
		<Dialog modal={true} onOpenChange={handleOpenChange} open={isOpen}>
			<DialogContent
				aria-describedby={undefined}
				aria-labelledby={titleId}
				className={sharedContentClassName}
			>
				<DialogHeader className='p-6 pb-2'>
					<DialogTitle className='flex items-center gap-2' id={titleId}>
						<div className='flex-1'>{title}</div>
						{typeof status === 'number' && <StatusBadge className='mr-14' status={status} />}
					</DialogTitle>
					<DialogDescription className='h-fit min-h-0 text-xs'>{description}</DialogDescription>
				</DialogHeader>
				{content}
			</DialogContent>
		</Dialog>
	);
};
