import { SearchXIcon } from 'lucide-react';

import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle
} from '@/shared/components/ui/shadcn/empty';

export const SearchEmpty = ({ query }: { query: string }) => {
	return (
		<Empty className='gap-2 py-12'>
			<EmptyHeader>
				<EmptyMedia className='bg-muted/60 text-muted-foreground size-12 rounded-full' variant='icon'>
					<SearchXIcon />
				</EmptyMedia>
				<EmptyTitle className='text-sm'>
					Tidak ada menu yang sesuai dengan &ldquo;{query}&rdquo;
				</EmptyTitle>
				<EmptyDescription className='max-w-xs text-xs'>
					Coba periksa ejaan kata kunci Anda atau cari dengan istilah lain seperti nama modul atau
					dokumen terkait.
				</EmptyDescription>
			</EmptyHeader>
		</Empty>
	);
};
