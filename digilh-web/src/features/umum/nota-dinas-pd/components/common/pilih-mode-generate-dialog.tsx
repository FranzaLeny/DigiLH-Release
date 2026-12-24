'use client';

import { FileTextIcon, SparklesIcon } from 'lucide-react';

import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';

type PilihModeGenerateDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description: string;
	onSelect: (gunakanAi: boolean) => void;
};

export const PilihModeGenerateDialog = ({
	open,
	onOpenChange,
	title,
	description,
	onSelect
}: PilihModeGenerateDialogProps) => {
	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className='sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				<DialogFooter className='flex-col gap-2 sm:flex-row sm:justify-end'>
					<Button onClick={() => onSelect(false)} type='button' variant='outline'>
						<FileTextIcon className='mr-1 size-4' />
						Data Mentah (Manual)
					</Button>
					<Button onClick={() => onSelect(true)} type='button'>
						<SparklesIcon className='mr-1 size-4' />
						Gunakan AI
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
