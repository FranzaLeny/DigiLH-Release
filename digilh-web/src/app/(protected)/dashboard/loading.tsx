import { ViewTransition } from 'react';

import { DashboardSkeleton } from '@/shared/components/skeleton';

export default function DashboardLoading() {
	return (
		<ViewTransition exit='slide-down'>
			<DashboardSkeleton />
		</ViewTransition>
	);
}
