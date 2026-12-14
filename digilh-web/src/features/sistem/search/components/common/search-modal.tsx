'use client';

import { useRouter } from 'next/navigation';
import { useMemo } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { TITLES } from '../../constants';
import { getSearchableMenuItems } from '../../utils/search-matcher';
import { SearchPalette } from './search-palette';

type SearchModalProps = { open: boolean; onOpenChange: (open: boolean) => void };

export const SearchModal = ({ open, onOpenChange }: SearchModalProps) => {
	const router = useRouter();
	const { user } = useSessionContext();

	const searchableItems = useMemo(() => {
		return getSearchableMenuItems(user?.role);
	}, [user?.role]);

	const handleClose = (route?: string) => {
		onOpenChange(false);
		if (route && typeof route === 'string') {
			router.push(route);
		}
	};

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className='gap-0 overflow-hidden p-0 sm:max-w-2xl' showCloseButton={false}>
				<DialogTitle className='sr-only'>{TITLES.search}</DialogTitle>
				<DialogDescription className='sr-only'>
					Pencarian menu, fitur, atau halaman di sistem
				</DialogDescription>
				<SearchPalette items={searchableItems} onClose={handleClose} />
			</DialogContent>
		</Dialog>
	);
};
