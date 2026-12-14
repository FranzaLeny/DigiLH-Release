import { eq, inArray, type SQL } from 'drizzle-orm';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';

export type StagingStatusFilter =
	| 'new'
	| 'updated'
	| 'synced'
	| 'all'
	| Array<'new' | 'updated' | 'synced'>;

export interface CommonSyncParams {
	ids?: number[] | undefined;
	status?: StagingStatusFilter | undefined;
	tahun: number;
}

export const buildStatusCondition = (
	statusColumn: AnySQLiteColumn,
	statusFilter: StagingStatusFilter = ['new', 'updated']
): SQL<unknown> | undefined => {
	if (statusFilter === 'all') {
		return undefined;
	}
	if (Array.isArray(statusFilter)) {
		if (statusFilter.length === 0) return undefined;
		return inArray(statusColumn, statusFilter);
	}
	if (statusFilter === 'new' || statusFilter === 'updated' || statusFilter === 'synced') {
		return eq(statusColumn, statusFilter);
	}
	return inArray(statusColumn, ['new', 'updated']);
};
