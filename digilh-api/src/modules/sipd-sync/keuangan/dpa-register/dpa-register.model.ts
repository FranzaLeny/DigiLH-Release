import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { dpaRegister } from '@/modules/schema';

export type DpaRegisterInsert = typeof dpaRegister.$inferInsert;

export type SyncDpaRegisterItem = Omit<
	DpaRegisterInsert,
	'id' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;

export interface UpsertDpaRegisterSipdParams {
	items: DpaRegisterInsert[];
	client?: typeof db | DbTransaction;
}
