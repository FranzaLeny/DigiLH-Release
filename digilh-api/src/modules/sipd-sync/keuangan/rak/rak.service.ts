import type { SessionUser } from '@/core/middlewares/auth';

import type { RakInsert, SyncRakItem } from './rak.model';
import { upsertRakSipd } from './rak.repository';

export const syncRakFromSipd = async (items: SyncRakItem[], session: SessionUser) => {
	const data: RakInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRakSipd({ items: data });
};
