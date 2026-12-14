import { SearchXIcon } from 'lucide-react';

export const SearchEmpty = ({ query }: { query: string }) => {
	return (
		<div className='flex flex-col items-center justify-center gap-2 py-12 text-center'>
			<div className='bg-muted/60 text-muted-foreground flex size-12 items-center justify-center rounded-full'>
				<SearchXIcon className='size-6' />
			</div>
			<div className='text-foreground text-sm font-medium'>
				Tidak ada menu yang sesuai dengan &ldquo;{query}&rdquo;
			</div>
			<p className='text-muted-foreground max-w-xs text-xs'>
				Coba periksa ejaan kata kunci Anda atau cari dengan istilah lain seperti nama modul atau dokumen
				terkait.
			</p>
		</div>
	);
};
