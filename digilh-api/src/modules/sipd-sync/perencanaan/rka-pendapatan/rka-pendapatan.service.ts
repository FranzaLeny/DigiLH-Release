import type { SessionUser } from '@/core/middlewares/auth';

import type { RkaPendapatanInsert, SyncRkaPendapatanItem } from './rka-pendapatan.model';
import { upsertRkaPendapatanSipd } from './rka-pendapatan.repository';

export const syncRkaPendapatanFromSipd = async (
	items: SyncRkaPendapatanItem[],
	session: SessionUser
) => {
	const data: RkaPendapatanInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaPendapatanSipd({ items: data });
};
