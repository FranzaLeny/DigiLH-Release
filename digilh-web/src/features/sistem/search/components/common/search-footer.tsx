import { CornerDownLeftIcon } from 'lucide-react';

import { Kbd, KbdGroup } from '@/shared/components/ui/shadcn/kbd';

export const SearchFooter = () => {
	return (
		<div className='bg-muted/30 text-muted-foreground flex items-center justify-between border-t px-4 py-2.5 text-xs'>
			<div className='flex items-center gap-3'>
				<span className='inline-flex items-center gap-1'>
					<KbdGroup>
						<Kbd>↑</Kbd>
						<Kbd>↓</Kbd>
					</KbdGroup>
					<span>Navigasi</span>
				</span>
				<span className='inline-flex items-center gap-1'>
					<Kbd>
						<CornerDownLeftIcon className='size-2.5' />
					</Kbd>
					<span>Buka Menu</span>
				</span>
			</div>
			<div className='flex items-center gap-1'>
				<Kbd>Esc</Kbd>
				<span>Tutup</span>
			</div>
		</div>
	);
};
