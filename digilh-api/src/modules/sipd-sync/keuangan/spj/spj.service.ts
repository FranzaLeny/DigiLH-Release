import type { SessionUser } from '@/core/middlewares/auth';

import type { SpjInsert, SyncSpjItem } from './spj.model';
import { upsertSpjSipd } from './spj.repository';

export const syncSpjFromSipd = async (items: SyncSpjItem[], session: SessionUser) => {
	const data: SpjInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertSpjSipd({ items: data });
};
