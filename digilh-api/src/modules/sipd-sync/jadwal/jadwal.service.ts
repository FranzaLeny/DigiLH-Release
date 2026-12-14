import type { SessionUser } from '@/core/middlewares/auth';

import type { InsertItem, SyncItem } from './jadwal.model';
import { upsertDataSipd } from './jadwal.repository';

export const syncFromSipd = async (items: SyncItem[], session: SessionUser) => {
	const data: InsertItem[] = items.map((item) => ({
		...item,
		isSipd: 1,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertDataSipd({ items: data });
};
