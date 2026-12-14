import { CornerDownLeftIcon } from 'lucide-react';

export const SearchFooter = () => {
	return (
		<div className='bg-muted/30 text-muted-foreground flex items-center justify-between border-t px-4 py-2.5 text-xs'>
			<div className='flex items-center gap-3'>
				<span className='inline-flex items-center gap-1'>
					<kbd className='bg-background text-foreground rounded border px-1.5 py-0.5 font-mono text-[10px] shadow-xs'>
						↑
					</kbd>
					<kbd className='bg-background text-foreground rounded border px-1.5 py-0.5 font-mono text-[10px] shadow-xs'>
						↓
					</kbd>
					<span>Navigasi</span>
				</span>
				<span className='inline-flex items-center gap-1'>
					<kbd className='bg-background text-foreground rounded border px-1.5 py-0.5 font-mono text-[10px] shadow-xs'>
						<CornerDownLeftIcon className='inline size-2.5' />
					</kbd>
					<span>Buka Menu</span>
				</span>
			</div>
			<div className='flex items-center gap-1'>
				<kbd className='bg-background text-foreground rounded border px-1.5 py-0.5 font-mono text-[10px] shadow-xs'>
					Esc
				</kbd>
				<span>Tutup</span>
			</div>
		</div>
	);
};
