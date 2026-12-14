import { ViewTransition } from 'react';

import { TablePageSkeleton } from '@/shared/components/skeleton';

export default function RootLoading() {
	return (
		<ViewTransition exit='slide-down'>
			<TablePageSkeleton />
		</ViewTransition>
	);
}
